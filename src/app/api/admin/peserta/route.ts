import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";

const USERNAME_DOMAIN = "@peserta.caps.local";

function toEmail(username: string) {
  return `${username.trim().toLowerCase()}${USERNAME_DOMAIN}`;
}

// Buat satu atau banyak akun peserta.
// Body: { batch_id, peserta: [{ nama, username, password }] }
export async function POST(req: Request) {
  const { user } = await requireAdmin();
  if (!user) return NextResponse.json({ error: "Tidak berwenang." }, { status: 403 });

  const { batch_id, peserta } = await req.json().catch(() => ({}));
  if (!batch_id) return NextResponse.json({ error: "Batch wajib dipilih." }, { status: 400 });
  if (!Array.isArray(peserta) || peserta.length === 0) {
    return NextResponse.json({ error: "Daftar peserta kosong." }, { status: 400 });
  }

  const admin = createAdminClient();
  const hasil: { nama: string; username: string; ok: boolean; pesan?: string }[] = [];

  for (const p of peserta) {
    const nama = (p.nama ?? "").trim();
    const username = (p.username ?? "").trim().toLowerCase();
    const password = (p.password ?? "").trim();

    if (!nama || !username || !password) {
      hasil.push({ nama, username, ok: false, pesan: "Data tidak lengkap." });
      continue;
    }
    if (password.length < 6) {
      hasil.push({ nama, username, ok: false, pesan: "Password minimal 6 karakter." });
      continue;
    }

    // Buat user auth
    const { data: created, error: errAuth } = await admin.auth.admin.createUser({
      email: toEmail(username),
      password,
      email_confirm: true,
      user_metadata: { nama, role: "peserta" },
    });

    if (errAuth || !created.user) {
      hasil.push({ nama, username, ok: false, pesan: errAuth?.message?.includes("already") ? "Username sudah dipakai." : "Gagal membuat akun." });
      continue;
    }

    // Buat profil peserta tertaut batch
    const { error: errProfile } = await admin.from("profiles").insert({
      id: created.user.id, nama, role: "peserta", batch_id, aktif: true,
    });
    if (errProfile) {
      // rollback auth user bila profil gagal
      await admin.auth.admin.deleteUser(created.user.id);
      hasil.push({ nama, username, ok: false, pesan: "Gagal menyimpan profil." });
      continue;
    }

    // Inisialisasi progres
    await admin.from("participant_progress").insert({
      peserta_id: created.user.id, batch_id, status: "belum_mulai", jumlah_jawab: 0,
    });

    hasil.push({ nama, username, ok: true });
  }

  const berhasil = hasil.filter((h) => h.ok).length;
  return NextResponse.json({ ok: true, berhasil, total: hasil.length, detail: hasil });
}

// Reset password / nonaktifkan peserta
// Body: { peserta_id, password? , aktif? }
export async function PATCH(req: Request) {
  const { user } = await requireAdmin();
  if (!user) return NextResponse.json({ error: "Tidak berwenang." }, { status: 403 });

  const { peserta_id, password, aktif } = await req.json().catch(() => ({}));
  if (!peserta_id) return NextResponse.json({ error: "Peserta tidak valid." }, { status: 400 });

  const admin = createAdminClient();

  if (typeof password === "string" && password.length >= 6) {
    const { error } = await admin.auth.admin.updateUserById(peserta_id, { password });
    if (error) return NextResponse.json({ error: "Gagal reset password." }, { status: 500 });
  }
  if (typeof aktif === "boolean") {
    const { error } = await admin.from("profiles").update({ aktif }).eq("id", peserta_id);
    if (error) return NextResponse.json({ error: "Gagal memperbarui status." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
