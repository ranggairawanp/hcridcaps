-- ============================================================
-- CAPS Online — Patch 005: Kunci kolom mapping soal
-- ============================================================
-- Masalah: policy questions_select mengizinkan semua user
-- terautentikasi membaca SEMUA kolom, termasuk mapping_a dan
-- mapping_b (kunci skoring). UI memang hanya mengambil teks,
-- tetapi peserta yang paham PostgREST bisa query kolom mapping
-- langsung dengan anon key dan mengatur profilnya sendiri.
--
-- Solusi: column-level privilege. Role authenticated hanya boleh
-- SELECT kolom id, teks_a, teks_b. Skoring tetap aman karena
-- API /api/submit membaca mapping via service_role.
--
-- Jalankan sekali di SQL Editor Supabase.
-- ============================================================

revoke select on table questions from authenticated;
revoke select on table questions from anon;

grant select (id, teks_a, teks_b) on table questions to authenticated;

-- Verifikasi (jalankan sebagai user peserta biasa, harus error):
-- select mapping_a from questions limit 1;
