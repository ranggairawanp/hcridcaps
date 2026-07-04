-- ============================================================
-- CAPS Online — Migrasi 002: Row Level Security (RLS)
-- Peserta hanya akses datanya sendiri. Admin akses penuh sesuai peran.
-- ============================================================

-- Helper: cek apakah pengguna saat ini admin
create or replace function is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role = 'admin' and aktif = true
  );
$$;

-- Aktifkan RLS di semua tabel
alter table profiles              enable row level security;
alter table batches               enable row level security;
alter table questions             enable row level security;
alter table responses             enable row level security;
alter table results               enable row level security;
alter table participant_progress  enable row level security;

-- ---------- PROFILES ----------
-- Peserta membaca profilnya sendiri; admin membaca semua.
create policy profiles_select on profiles for select
  using (id = auth.uid() or is_admin());
-- Hanya admin yang membuat/ubah profil (pembuatan akun peserta via admin/service role).
create policy profiles_admin_write on profiles for all
  using (is_admin()) with check (is_admin());

-- ---------- BATCHES ----------
-- Peserta membaca batch miliknya; admin membaca & kelola semua.
create policy batches_select on batches for select
  using (is_admin() or id in (select batch_id from profiles where id = auth.uid()));
create policy batches_admin_write on batches for all
  using (is_admin()) with check (is_admin());

-- ---------- QUESTIONS ----------
-- Semua pengguna terautentikasi boleh membaca soal. Hanya admin yang ubah.
create policy questions_select on questions for select
  using (auth.role() = 'authenticated');
create policy questions_admin_write on questions for all
  using (is_admin()) with check (is_admin());

-- ---------- RESPONSES ----------
-- Peserta menulis & membaca jawabannya sendiri, HANYA bila batch aktif & dalam jendela waktu.
create policy responses_participant_select on responses for select
  using (peserta_id = auth.uid() or is_admin());

create policy responses_participant_insert on responses for insert
  with check (
    peserta_id = auth.uid()
    and exists (
      select 1 from batches b
      where b.id = responses.batch_id
        and b.status = 'aktif'
        and now() between b.waktu_mulai and b.waktu_selesai
    )
    -- Kunci: tidak boleh menulis bila hasil sudah final
    and not exists (
      select 1 from results r
      where r.peserta_id = auth.uid() and r.batch_id = responses.batch_id
    )
  );

create policy responses_participant_update on responses for update
  using (peserta_id = auth.uid())
  with check (
    peserta_id = auth.uid()
    and exists (
      select 1 from batches b
      where b.id = responses.batch_id
        and b.status = 'aktif'
        and now() between b.waktu_mulai and b.waktu_selesai
    )
    and not exists (
      select 1 from results r
      where r.peserta_id = auth.uid() and r.batch_id = responses.batch_id
    )
  );

-- ---------- RESULTS ----------
-- Keputusan produk: peserta TIDAK melihat hasil. Hanya admin.
-- (Skoring ditulis oleh service role di server, melewati RLS.)
create policy results_admin_select on results for select
  using (is_admin());
create policy results_admin_write on results for all
  using (is_admin()) with check (is_admin());

-- ---------- PARTICIPANT_PROGRESS ----------
create policy progress_select on participant_progress for select
  using (peserta_id = auth.uid() or is_admin());
create policy progress_participant_upsert on participant_progress for all
  using (peserta_id = auth.uid() or is_admin())
  with check (peserta_id = auth.uid() or is_admin());
