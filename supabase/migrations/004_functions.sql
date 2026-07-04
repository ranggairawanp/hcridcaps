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
