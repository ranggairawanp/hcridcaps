import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { scoreCaps } from "@/lib/scoring";
import type { Choice, Question } from "@/lib/types";

export async function POST(req: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });

  const { batchId } = await req.json().catch(() => ({}));
  if (!batchId) return NextResponse.json({ error: "Batch tidak valid." }, { status: 400 });

  // Cegah submit ganda
  const { count: adaHasil } = await supabase
    .from("results").select("*", { count: "exact", head: true })
    .eq("peserta_id", user.id).eq("batch_id", batchId);
  if ((adaHasil ?? 0) > 0) {
    return NextResponse.json({ error: "Asesmen sudah pernah dikirim." }, { status: 409 });
  }

  // Validasi batch aktif & dalam jendela waktu (server-side, tak bisa dilewati client)
  const { data: batch } = await supabase.from("batches").select("*").eq("id", batchId).single();
  const now = new Date();
  const aktif = batch?.status === "aktif" &&
    now >= new Date(batch.waktu_mulai) && now <= new Date(batch.waktu_selesai);
  if (!aktif) return NextResponse.json({ error: "Sesi tidak sedang aktif." }, { status: 403 });

  // Ambil jawaban peserta + soal (dengan mapping) via service role
  const admin = createAdminClient();
  const { data: responses } = await admin
    .from("responses").select("nomor_soal, pilihan")
    .eq("peserta_id", user.id).eq("batch_id", batchId);

  if (!responses || responses.length !== 18) {
    return NextResponse.json({ error: "Jawaban belum lengkap (harus 18 nomor)." }, { status: 400 });
  }

  const { data: questions } = await admin
    .from("questions").select("id, teks_a, teks_b, mapping_a, mapping_b").order("id");

  const answers: Record<number, Choice> = {};
  responses.forEach((r) => { answers[r.nomor_soal] = r.pilihan as Choice; });

  // Skoring
  let hasil;
  try {
    hasil = scoreCaps(answers, (questions ?? []) as Question[]);
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? "Gagal menghitung skor." }, { status: 500 });
  }

  // Simpan hasil (service role menembus RLS results)
  const { error: errInsert } = await admin.from("results").insert({
    peserta_id: user.id,
    batch_id: batchId,
    total_o: hasil.totals.O,
    total_g: hasil.totals.G,
    total_d: hasil.totals.D,
    total_i: hasil.totals.I,
    tipe: hasil.tipe,
    garis_batas: hasil.garisBatas,
    catatan_batas: hasil.catatanBatas,
    dirilis: false,
    waktu_selesai: new Date().toISOString(),
  });
  if (errInsert) {
    return NextResponse.json({ error: "Gagal menyimpan hasil." }, { status: 500 });
  }

  // Tandai progres selesai
  await admin.from("participant_progress").upsert({
    peserta_id: user.id, batch_id: batchId, status: "selesai",
    jumlah_jawab: 18, updated_at: new Date().toISOString(),
  }, { onConflict: "peserta_id" });

  return NextResponse.json({ ok: true });
}
