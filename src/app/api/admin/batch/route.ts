import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";

// Buat batch baru
export async function POST(req: Request) {
  const { user } = await requireAdmin();
  if (!user) return NextResponse.json({ error: "Tidak berwenang." }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const { nama, deskripsi, waktu_mulai, waktu_selesai, status } = body;

  if (!nama?.trim() || !waktu_mulai || !waktu_selesai) {
    return NextResponse.json({ error: "Nama, waktu mulai, dan waktu selesai wajib diisi." }, { status: 400 });
  }
  if (new Date(waktu_selesai) <= new Date(waktu_mulai)) {
    return NextResponse.json({ error: "Waktu selesai harus setelah waktu mulai." }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin.from("batches").insert({
    nama: nama.trim(),
    deskripsi: deskripsi?.trim() || null,
    waktu_mulai,
    waktu_selesai,
    status: status || "draft",
    dibuat_oleh: user.id,
  }).select().single();

  if (error) return NextResponse.json({ error: "Gagal membuat batch." }, { status: 500 });
  return NextResponse.json({ ok: true, batch: data });
}

// Perbarui batch (status, waktu, dll.)
export async function PATCH(req: Request) {
  const { user } = await requireAdmin();
  if (!user) return NextResponse.json({ error: "Tidak berwenang." }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ error: "ID batch tidak valid." }, { status: 400 });

  if (updates.waktu_mulai && updates.waktu_selesai &&
      new Date(updates.waktu_selesai) <= new Date(updates.waktu_mulai)) {
    return NextResponse.json({ error: "Waktu selesai harus setelah waktu mulai." }, { status: 400 });
  }

  const admin = createAdminClient();
  const { error } = await admin.from("batches").update(updates).eq("id", id);
  if (error) return NextResponse.json({ error: "Gagal memperbarui batch." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
