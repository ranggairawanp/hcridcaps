// Tipe domain CAPS Online

export type UserRole = "admin" | "peserta";
export type BatchStatus = "draft" | "aktif" | "ditutup";
export type ParticipantStatus = "belum_mulai" | "sedang_mengerjakan" | "selesai";
export type CapsType = "Promotor" | "Controller" | "Analyzer" | "Supporter" | "Garis_Batas";
export type Dimension = "O" | "G" | "D" | "I";
export type Choice = "A" | "B";

export interface Profile {
  id: string;
  nama: string;
  role: UserRole;
  batch_id: string | null;
  aktif: boolean;
  created_at: string;
}

export interface Batch {
  id: string;
  nama: string;
  deskripsi: string | null;
  waktu_mulai: string;
  waktu_selesai: string;
  status: BatchStatus;
  dibuat_oleh: string;
  created_at: string;
}

export interface Question {
  id: number;
  teks_a: string;
  teks_b: string;
  mapping_a: Dimension;
  mapping_b: Dimension;
}

export interface ResponseRow {
  id: string;
  peserta_id: string;
  batch_id: string;
  nomor_soal: number;
  pilihan: Choice;
  updated_at: string;
}

export interface Result {
  id: string;
  peserta_id: string;
  batch_id: string;
  total_o: number;
  total_g: number;
  total_d: number;
  total_i: number;
  tipe: CapsType;
  garis_batas: boolean;
  catatan_batas: string | null;
  dirilis: boolean;
  waktu_selesai: string;
}

export interface Totals {
  O: number;
  G: number;
  D: number;
  I: number;
}
