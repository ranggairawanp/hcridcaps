import type { Dimension, Choice, Totals, CapsType, Question } from "./types";

/**
 * Mesin skoring CAPS.
 * Logika sudah divalidasi (lihat scoring_test.py):
 * - Total selalu 18 poin.
 * - Sumbu Responsivitas (O/G) & Asertivitas (D/I) masing-masing 18 slot opsi.
 * - Soal 5 & 7 menyeberang sumbu (desain forced-choice ipsatif, valid).
 */

export interface ScoreOutput {
  totals: Totals;
  tipe: CapsType;          // "Garis_Batas" bila ada seri di salah satu sumbu
  tipeTerdekat: Exclude<CapsType, "Garis_Batas">;
  garisBatas: boolean;
  catatanBatas: string | null;
}

const COMBO: Record<string, Exclude<CapsType, "Garis_Batas">> = {
  OD: "Promotor",
  GD: "Controller",
  GI: "Analyzer",
  OI: "Supporter",
};

/**
 * @param answers  Map nomor soal (1..18) -> pilihan "A"|"B"
 * @param questions  Daftar soal berisi mapping_a / mapping_b (diambil dari DB)
 */
export function scoreCaps(
  answers: Record<number, Choice>,
  questions: Question[]
): ScoreOutput {
  const map = new Map<number, Question>();
  for (const q of questions) map.set(q.id, q);

  const totals: Totals = { O: 0, G: 0, D: 0, I: 0 };

  for (let n = 1; n <= 18; n++) {
    const q = map.get(n);
    const pilihan = answers[n];
    if (!q || !pilihan) {
      throw new Error(`Jawaban atau data soal nomor ${n} tidak lengkap.`);
    }
    const dim: Dimension = pilihan === "A" ? q.mapping_a : q.mapping_b;
    totals[dim] += 1;
  }

  const seriOG = totals.O === totals.G;
  const seriDI = totals.D === totals.I;
  const garisBatas = seriOG || seriDI;

  const resp: Dimension = totals.O > totals.G ? "O" : "G";
  const aser: Dimension = totals.D > totals.I ? "D" : "I";
  const tipeTerdekat = COMBO[`${resp}${aser}`];

  const catatan: string[] = [];
  if (seriOG) catatan.push("O=G");
  if (seriDI) catatan.push("D=I");

  return {
    totals,
    tipe: garisBatas ? "Garis_Batas" : tipeTerdekat,
    tipeTerdekat,
    garisBatas,
    catatanBatas: catatan.length ? catatan.join(", ") : null,
  };
}
