-- ============================================================
-- Perbaikan: fungsi distribusi_tipe
-- Jalankan ini SAJA bila Anda sudah sempat menjalankan skrip lama
-- dan berhenti karena error "column jumlah does not exist".
-- Aman dijalankan ulang (create or replace).
-- ============================================================

create or replace function distribusi_tipe(p_batch_id uuid)
returns table(tipe caps_type, jumlah bigint)
language sql stable security definer as $$
  select tipe, count(*)::bigint as jumlah
  from results
  where batch_id = p_batch_id
  group by tipe
  order by jumlah desc;
$$;

-- Lanjutkan sisa index (aman diulang, pakai IF NOT EXISTS)
create index if not exists idx_progress_batch_status
  on participant_progress(batch_id, status);

create index if not exists idx_results_peserta_batch
  on results(peserta_id, batch_id);

create index if not exists idx_batches_status_waktu
  on batches(status, waktu_mulai, waktu_selesai);
