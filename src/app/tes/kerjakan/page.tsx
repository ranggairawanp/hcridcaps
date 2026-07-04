import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Kuisioner } from "./ui";
import type { Question, Choice } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Kerjakan() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/tes/login");

  const { data: profile } = await supabase
    .from("profiles").select("nama, batch_id").eq("id", user.id).single();
  if (!profile?.batch_id) redirect("/tes");

  // Cegah masuk bila sudah ada hasil final
  const { count: sudahSelesai } = await supabase
    .from("results").select("*", { count: "exact", head: true }).eq("peserta_id", user.id);
  if ((sudahSelesai ?? 0) > 0) redirect("/tes");

  // Validasi batch aktif & dalam jendela waktu
  const { data: batch } = await supabase
    .from("batches").select("*").eq("id", profile.batch_id).single();
  const now = new Date();
  const aktif = batch?.status === "aktif" &&
    now >= new Date(batch.waktu_mulai) && now <= new Date(batch.waktu_selesai);
  if (!aktif) redirect("/tes");

  // Muat 18 soal (tanpa mapping — mapping tak perlu dikirim ke client)
  const { data: questions } = await supabase
    .from("questions").select("id, teks_a, teks_b").order("id");

  // Muat jawaban tersimpan (untuk lanjut dari titik terakhir)
  const { data: saved } = await supabase
    .from("responses").select("nomor_soal, pilihan").eq("peserta_id", user.id);

  const tersimpan: Record<number, Choice> = {};
  (saved ?? []).forEach((r) => { tersimpan[r.nomor_soal] = r.pilihan as Choice; });

  return (
    <Kuisioner
      nama={profile.nama}
      batchId={profile.batch_id}
      questions={(questions ?? []) as Pick<Question, "id" | "teks_a" | "teks_b">[]}
      tersimpan={tersimpan}
    />
  );
}
