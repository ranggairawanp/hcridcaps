-- ============================================================
-- CAPS Online — Membuat admin pertama
-- ============================================================
-- Admin pertama tidak bisa dibuat lewat aplikasi (belum ada admin
-- yang login). Buat satu kali dengan langkah berikut.
--
-- LANGKAH 1 — Buat user auth via dashboard Supabase:
--   Authentication > Users > Add user > Create new user
--   Email    : admin@hcr.id   (atau email admin Anda)
--   Password : (tetapkan password kuat)
--   Centang  : Auto Confirm User
--
-- LANGKAH 2 — Salin User UID yang muncul, lalu jalankan query di
--   bawah ini di SQL Editor. Ganti nilai UID dan nama.
-- ============================================================

insert into profiles (id, nama, role, aktif)
values (
  'GANTI-DENGAN-USER-UID',   -- UID dari langkah 1
  'Administrator HCR.ID',    -- nama admin
  'admin',
  true
)
on conflict (id) do update
  set role = 'admin', aktif = true, nama = excluded.nama;

-- Verifikasi:
-- select id, nama, role from profiles where role = 'admin';
