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
