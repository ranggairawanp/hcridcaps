-- ============================================================
-- CAPS Online — Skema Database (Supabase / PostgreSQL)
-- Migrasi 001: Skema inti
-- ============================================================

-- ---------- ENUM ----------
create type user_role as enum ('admin', 'peserta');
create type batch_status as enum ('draft', 'aktif', 'ditutup');
create type participant_status as enum ('belum_mulai', 'sedang_mengerjakan', 'selesai');
create type caps_type as enum ('Promotor', 'Controller', 'Analyzer', 'Supporter', 'Garis_Batas');
create type dimension as enum ('O', 'G', 'D', 'I');
create type choice as enum ('A', 'B');

-- ---------- PROFILES ----------
-- Memperluas auth.users dengan peran dan data aplikasi.
create table profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  nama        text not null,
  role        user_role not null default 'peserta',
  batch_id    uuid,
  aktif       boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------- BATCHES ----------
create table batches (
  id            uuid primary key default gen_random_uuid(),
  nama          text not null,
  deskripsi     text,
  waktu_mulai   timestamptz not null,
  waktu_selesai timestamptz not null,
  status        batch_status not null default 'draft',
  dibuat_oleh   uuid not null references profiles(id),
  created_at    timestamptz not null default now(),
  constraint waktu_valid check (waktu_selesai > waktu_mulai)
);

-- Tautan profiles.batch_id -> batches.id (ditambahkan setelah batches ada)
alter table profiles
  add constraint fk_profiles_batch
  foreign key (batch_id) references batches(id) on delete set null;

-- ---------- QUESTIONS ----------
-- 18 butir. Mapping A/B disimpan sebagai data (bukan di kode) agar dapat diaudit.
create table questions (
  id          smallint primary key,      -- 1..18
  teks_a      text not null,
  teks_b      text not null,
  mapping_a   dimension not null,
  mapping_b   dimension not null,
  created_at  timestamptz not null default now()
);

-- ---------- RESPONSES ----------
-- Satu baris per jawaban butir. Disimpan bertahap (tahan putus koneksi).
create table responses (
  id          uuid primary key default gen_random_uuid(),
  peserta_id  uuid not null references profiles(id) on delete cascade,
  batch_id    uuid not null references batches(id) on delete cascade,
  nomor_soal  smallint not null references questions(id),
  pilihan     choice not null,
  updated_at  timestamptz not null default now(),
  unique (peserta_id, nomor_soal)
);

-- ---------- RESULTS ----------
create table results (
  id            uuid primary key default gen_random_uuid(),
  peserta_id    uuid not null references profiles(id) on delete cascade,
  batch_id      uuid not null references batches(id) on delete cascade,
  total_o       smallint not null,
  total_g       smallint not null,
  total_d       smallint not null,
  total_i       smallint not null,
  tipe          caps_type not null,
  garis_batas   boolean not null default false,   -- true bila terjadi seri pada salah satu sumbu
  catatan_batas text,                              -- penjelasan seri (mis. "O=G")
  dirilis       boolean not null default false,    -- admin merilis laporan ke arsip
  waktu_selesai timestamptz not null default now(),
  unique (peserta_id, batch_id)
);

-- Status pengerjaan peserta diturunkan; disimpan untuk kueri dashboard cepat.
create table participant_progress (
  peserta_id  uuid primary key references profiles(id) on delete cascade,
  batch_id    uuid not null references batches(id) on delete cascade,
  status      participant_status not null default 'belum_mulai',
  jumlah_jawab smallint not null default 0,
  updated_at  timestamptz not null default now()
);

-- ---------- INDEX ----------
create index idx_responses_peserta on responses(peserta_id);
create index idx_results_batch on results(batch_id);
create index idx_profiles_batch on profiles(batch_id);
create index idx_profiles_role on profiles(role);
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
-- ============================================================
-- CAPS Online — Migrasi 003: Seed 18 soal + mapping terkoreksi
-- Butir 12 dikoreksi: 12A->O, 12B->G (semula D/I di lembar cetak).
-- Kolom O/G = Responsivitas (People/Task); D/I = Asertivitas (Aggressive/Submissive).
-- ============================================================

insert into questions (id, teks_a, teks_b, mapping_a, mapping_b) values
(1,
 'Saya biasanya terbuka untuk mengenal orang-orang secara pribadi dan menjalin hubungan dengan mereka.',
 'Saya tidak terbiasa terbuka untuk mengenal orang-orang secara pribadi dan menjalin hubungan dengan mereka.',
 'O','G'),
(2,
 'Saya biasanya bereaksi perlahan dan direncanakan.',
 'Saya biasanya bereaksi cepat dan spontan.',
 'I','D'),
(3,
 'Saya biasanya menjaga dalam memberikan waktu saya untuk orang lain.',
 'Saya biasanya terbuka dalam memberikan waktu saya untuk orang lain.',
 'G','O'),
(4,
 'Saya biasanya memperkenalkan diri saya saat pertemuan sosial.',
 'Saya biasanya menunggu orang lain memperkenalkan dirinya kepada saya saat pertemuan sosial.',
 'D','I'),
(5,
 'Saya biasanya fokus membicarakan kepentingan orang yang terlibat meskipun pembicaraan tersebut diluar dari bisnis atau tugas ditangan.',
 'Saya biasanya fokus membicarakan tugas, masalah, dan bisnis.',
 'I','G'),
(6,
 'Saya biasanya kurang tegas dan bisa bersabar dengan kecepatan lambat.',
 'Saya biasanya tegas dan saya bisa menjadi tidak sabar dengan kecepatan lambat.',
 'I','D'),
(7,
 'Saya biasanya membuat keputusan berdasarkan fakta atau bukti.',
 'Saya biasanya membuat keputusan berdasarkan perasaan, pengalaman, atau hubungan.',
 'G','D'),
(8,
 'Saya biasanya sering berkontribusi saat melakukan pembicaraan dalam grup.',
 'Saya biasanya jarang berkontribusi saat melakukan pembicaraan dalam grup.',
 'D','I'),
(9,
 'Saya biasanya lebih suka bekerja dengan atau melalui orang lain dan memberikan dukungan bila memungkinkan.',
 'Saya biasanya lebih suka bekerja secara mandiri atau mengajarkan keterlibatan orang lain dalam suatu kondisi.',
 'O','G'),
(10,
 'Saya biasanya bertanya atau berbicara tentatif dan tidak langsung.',
 'Saya biasanya membuat pertanyaan berempati atau langsung menyatakan pendapat.',
 'I','D'),
(11,
 'Saya biasanya berfokus pada ide-ide, konsep, atau hasil.',
 'Saya biasanya berfokus pada orang-orang, interaksi, dan perasaan.',
 'G','O'),
(12,
 'Saya biasanya menggunakan gerak tubuh, ekspresi wajah, dan intonasi suara untuk menekankan poin-poin pembicaraan.',
 'Saya biasanya tidak menggunakan gerak tubuh, ekspresi wajah, dan intonasi suara untuk menekankan poin-poin pembicaraan.',
 'O','G'),
(13,
 'Saya biasanya menerima pandangan orang lain (ide, perasaan, dan kekhawatiran).',
 'Saya biasanya tidak menerima pandangan orang lain (ide, perasaan, dan kekhawatiran).',
 'O','G'),
(14,
 'Saya biasanya menanggapi risiko dengan mengubah secara hati-hati atau diprediksi.',
 'Saya biasanya menanggapi risiko dengan mengubah secara dinamis dan tidak terduga.',
 'I','D'),
(15,
 'Saya biasanya lebih memilih untuk menjaga perasaan dan pikiran pribadi daripada berbagi ketika saya ingin melakukan sesuatu.',
 'Saya biasanya merasa lebih alami dan mudah untuk berbagi dan mendiskusikan perasaan dan pikiran pribadi saya kepada orang lain.',
 'G','O'),
(16,
 'Saya biasanya mencari pengalaman dan situasi yang baru dan berbeda.',
 'Saya biasanya memilih situasi yang sudah saya ketahui atau serupa dan berhubungan.',
 'D','I'),
(17,
 'Saya biasanya responsif terhadap agenda, minat dan perhatian orang lain.',
 'Saya biasanya diarahkan mengenai agenda saya sendiri, kepentingan dan keprihatinan.',
 'O','G'),
(18,
 'Saya biasanya menanggapi konflik perlahan dan tidak langsung.',
 'Saya biasanya menanggapi konflik dengan cepat dan langsung.',
 'I','D');
-- ============================================================
-- CAPS Online — Migrasi 004: Fungsi & trigger pendukung
-- Menyiapkan integritas data dan performa pada beban serentak.
-- ============================================================

-- Trigger: perbarui updated_at pada participant_progress secara otomatis
create or replace function touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_progress_touch
  before update on participant_progress
  for each row execute function touch_updated_at();

create trigger trg_responses_touch
  before update on responses
  for each row execute function touch_updated_at();

-- Fungsi ringkas: statistik distribusi tipe per batch (untuk dashboard admin).
-- Dijalankan di sisi database agar tidak menarik seluruh baris ke aplikasi.
create or replace function distribusi_tipe(p_batch_id uuid)
returns table(tipe caps_type, jumlah bigint)
language sql stable security definer as $$
  select tipe, count(*)::bigint as jumlah
  from results
  where batch_id = p_batch_id
  group by tipe
  order by jumlah desc;
$$;

-- Index tambahan untuk kueri dashboard yang sering (status per batch)
create index if not exists idx_progress_batch_status
  on participant_progress(batch_id, status);

create index if not exists idx_results_peserta_batch
  on results(peserta_id, batch_id);

-- Index untuk pencarian batch aktif berdasarkan waktu
create index if not exists idx_batches_status_waktu
  on batches(status, waktu_mulai, waktu_selesai);
