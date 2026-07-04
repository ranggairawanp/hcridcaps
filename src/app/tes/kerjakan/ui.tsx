"use client";

import { useMemo, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/Logo";
import type { Question, Choice } from "@/lib/types";

type Soal = Pick<Question, "id" | "teks_a" | "teks_b">;

export function Kuisioner(props: {
  nama: string;
  batchId: string;
  questions: Soal[];
  tersimpan: Record<number, Choice>;
}) {
  const router = useRouter();
  const supabase = createClient();
  const { questions, batchId } = props;

  const [answers, setAnswers] = useState<Record<number, Choice>>(props.tersimpan);
  const [idx, setIdx] = useState(() => {
    // Lompat ke butir pertama yang belum dijawab
    const firstUnanswered = questions.findIndex((q) => !props.tersimpan[q.id]);
    return firstUnanswered === -1 ? 0 : firstUnanswered;
  });
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = questions.length;
  const soal = questions[idx];
  const terjawab = Object.keys(answers).length;
  const progressPct = Math.round((terjawab / total) * 100);
  const semuaTerjawab = terjawab === total;

  const pilih = useCallback(async (pilihan: Choice) => {
    setError(null);
    const next = { ...answers, [soal.id]: pilihan };
    setAnswers(next);

    // Simpan bertahap (upsert) — tahan putus koneksi
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from("responses").upsert(
        { peserta_id: user.id, batch_id: batchId, nomor_soal: soal.id, pilihan,
          updated_at: new Date().toISOString() },
        { onConflict: "peserta_id,nomor_soal" }
      );
      await supabase.from("participant_progress").upsert(
        { peserta_id: user.id, batch_id: batchId, status: "sedang_mengerjakan",
          jumlah_jawab: Object.keys(next).length, updated_at: new Date().toISOString() },
        { onConflict: "peserta_id" }
      );
    }
    setSaving(false);

    // Maju otomatis ke butir berikutnya bila belum di akhir
    if (idx < total - 1) {
      setTimeout(() => setIdx((i) => Math.min(i + 1, total - 1)), 180);
    }
  }, [soal, idx, total, answers, batchId, supabase]);

  async function submit() {
    if (!semuaTerjawab) {
      setError("Masih ada nomor yang belum dijawab. Lengkapi semua sebelum mengirim.");
      return;
    }
    setSubmitting(true);
    setError(null);
    const res = await fetch("/api/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ batchId }),
    });
    if (!res.ok) {
      setSubmitting(false);
      const j = await res.json().catch(() => ({}));
      setError(j.error || "Gagal mengirim jawaban. Coba lagi.");
      return;
    }
    router.push("/tes/selesai");
    router.refresh();
  }

  const pilihanSaatIni = answers[soal.id];

  return (
    <main style={s.page}>
      <header style={s.header}>
        <Logo height={24} />
        <div className="row" style={{ gap: 14 }}>
          <span className="num" style={{ fontSize: 12, color: "var(--ink-3)" }}>
            {terjawab}/{total} terjawab
          </span>
          {saving && <span className="badge b-info"><span className="dot" />menyimpan</span>}
        </div>
      </header>

      {/* Progress */}
      <div style={s.progressWrap}>
        <div className="bar-track"><div className="bar-fill" style={{ width: `${progressPct}%` }} /></div>
      </div>

      <div style={s.body}>
        <div style={{ maxWidth: 680, width: "100%" }}>
          <div className="spread" style={{ marginBottom: 18 }}>
            <span className="subt">Nomor {soal.id} dari {total}</span>
            <div className="row" style={{ gap: 6 }}>
              <button className="btn btn-quiet sm" onClick={() => setIdx((i) => Math.max(0, i - 1))}
                disabled={idx === 0}>Sebelumnya</button>
              <button className="btn btn-quiet sm" onClick={() => setIdx((i) => Math.min(total - 1, i + 1))}
                disabled={idx === total - 1}>Berikutnya</button>
            </div>
          </div>

          <h2 style={s.prompt}>Pilih pernyataan yang paling menggambarkan diri Anda</h2>

          <div className="stack" style={{ gap: 12, marginTop: 20 }}>
            <OpsiButton label="A" text={soal.teks_a}
              active={pilihanSaatIni === "A"} onClick={() => pilih("A")} />
            <OpsiButton label="B" text={soal.teks_b}
              active={pilihanSaatIni === "B"} onClick={() => pilih("B")} />
          </div>

          {error && (
            <div className="alert al-dng" style={{ marginTop: 20 }} role="alert">
              <span>{error}</span>
            </div>
          )}

          {/* Peta navigasi butir */}
          <div style={s.dots}>
            {questions.map((q, i) => {
              const done = !!answers[q.id];
              const here = i === idx;
              return (
                <button key={q.id} onClick={() => setIdx(i)}
                  aria-label={`Ke nomor ${q.id}`}
                  style={{
                    ...s.dot,
                    background: here ? "var(--primary)" : done ? "var(--primary-tint)" : "var(--surface)",
                    color: here ? "#fff" : done ? "var(--primary)" : "var(--ink-3)",
                    borderColor: here ? "var(--primary)" : done ? "var(--primary-tint-2)" : "var(--border)",
                    fontWeight: here || done ? 700 : 500,
                  }}>
                  {q.id}
                </button>
              );
            })}
          </div>

          {/* Submit */}
          <div style={{ marginTop: 28, display: "flex", justifyContent: "flex-end" }}>
            <button className="btn btn-primary lg" onClick={submit}
              disabled={!semuaTerjawab || submitting}>
              {submitting ? <span className="spin" /> : "Kirim jawaban"}
            </button>
          </div>
          {!semuaTerjawab && (
            <p className="hint" style={{ textAlign: "right", marginTop: 8 }}>
              Lengkapi seluruh {total} nomor untuk mengirim.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

function OpsiButton({ label, text, active, onClick }:
  { label: string; text: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{
      display: "flex", gap: 14, alignItems: "flex-start", textAlign: "left",
      border: `1.5px solid ${active ? "var(--primary)" : "var(--border)"}`,
      background: active ? "var(--primary-tint)" : "var(--surface)",
      borderRadius: "var(--r-md)", padding: "16px 18px", width: "100%",
      transition: "all var(--dur-fast) var(--ease-out)", boxShadow: active ? "var(--e1)" : "none",
    }}>
      <span style={{
        flex: "none", width: 30, height: 30, borderRadius: 8, display: "grid", placeItems: "center",
        fontFamily: "var(--font-num)", fontWeight: 700, fontSize: 14,
        background: active ? "var(--primary)" : "var(--surface-2)",
        color: active ? "#fff" : "var(--ink-3)",
      }}>{label}</span>
      <span style={{ fontSize: 14.5, lineHeight: 1.55, color: "var(--ink)", paddingTop: 3 }}>{text}</span>
    </button>
  );
}

const s: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", display: "flex", flexDirection: "column" },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "16px 28px", background: "var(--surface)", borderBottom: "1px solid var(--border)" },
  progressWrap: { padding: "0 28px", background: "var(--surface)", paddingBottom: 14 },
  body: { flex: 1, display: "flex", justifyContent: "center", padding: "40px 28px" },
  prompt: { fontSize: 20, fontWeight: 700, letterSpacing: "-.3px", color: "var(--ink)" },
  dots: { display: "flex", flexWrap: "wrap", gap: 7, marginTop: 30, justifyContent: "center" },
  dot: { width: 34, height: 34, borderRadius: 8, border: "1px solid", fontFamily: "var(--font-num)",
    fontSize: 12.5, cursor: "pointer", transition: "all var(--dur-fast)" },
};
