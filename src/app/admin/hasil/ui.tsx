"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/Modal";

type Row = {
  id: string; peserta_id: string; batch_id: string; nama: string; batchNama: string;
  total_o: number; total_g: number; total_d: number; total_i: number;
  tipe: string; garis_batas: boolean; catatan_batas: string | null; dirilis: boolean;
  waktu_selesai: string;
};

const TIPE_WARNA: Record<string, string> = {
  Promotor: "b-acc", Controller: "b-info", Analyzer: "b-frz", Supporter: "b-ok", Garis_Batas: "b-warn",
};

export function HasilManager({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState("");
  const [hanyaBatas, setHanyaBatas] = useState(false);
  const [resolveRow, setResolveRow] = useState<Row | null>(null);

  const terlihat = useMemo(() => {
    let r = rows;
    if (hanyaBatas) r = r.filter((x) => x.garis_batas);
    const q = filter.trim().toLowerCase();
    if (q) r = r.filter((x) => x.nama.toLowerCase().includes(q) || x.batchNama.toLowerCase().includes(q));
    return r;
  }, [rows, filter, hanyaBatas]);

  const jumlahBatas = rows.filter((r) => r.garis_batas).length;

  async function rilis(row: Row, nilai: boolean) {
    await fetch("/api/admin/rilis", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ result_id: row.id, dirilis: nilai }),
    });
    router.refresh();
  }

  function unduhPdf(row: Row) {
    window.open(`/api/laporan/${row.id}`, "_blank");
  }

  return (
    <div>
      <header style={{ marginBottom: 24 }}>
        <span className="subt">Hasil & Laporan</span>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-1px", marginTop: 6 }}>Hasil asesmen</h1>
        <p className="muted" style={{ fontSize: 14, marginTop: 4 }}>Tinjau hasil, tetapkan tipe untuk profil garis batas, lalu rilis dan unduh laporan.</p>
      </header>

      {jumlahBatas > 0 && (
        <div className="alert al-warn" style={{ marginBottom: 20 }}>
          <span><span className="t">{jumlahBatas} profil garis batas menunggu peninjauan</span>
          Skor pada salah satu sumbu seri. Tetapkan tipe final sebelum merilis laporan.</span>
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div className="spread" style={{ padding: "14px 16px", borderBottom: "1px solid var(--border)" }}>
          <input className="inp" style={{ maxWidth: 300 }} placeholder="Cari nama atau batch"
            value={filter} onChange={(e) => setFilter(e.target.value)} />
          <label className="row" style={{ gap: 8, fontSize: 13, cursor: "pointer" }}>
            <input type="checkbox" checked={hanyaBatas} onChange={(e) => setHanyaBatas(e.target.checked)}
              style={{ width: 16, height: 16, accentColor: "var(--primary)" }} />
            Hanya garis batas
          </label>
        </div>

        {terlihat.length === 0 ? (
          <div style={{ padding: "44px 20px", textAlign: "center" }}>
            <p className="muted" style={{ fontSize: 14 }}>Belum ada hasil.</p>
          </div>
        ) : (
          <table className="tbl">
            <thead><tr><th>Nama</th><th>Batch</th><th>O·G·D·I</th><th>Tipe</th><th>Laporan</th><th></th></tr></thead>
            <tbody>
              {terlihat.map((r) => (
                <tr key={r.id}>
                  <td style={{ color: "var(--ink)", fontWeight: 600 }}>{r.nama}</td>
                  <td>{r.batchNama}</td>
                  <td className="num" style={{ letterSpacing: 1 }}>{r.total_o}·{r.total_g}·{r.total_d}·{r.total_i}</td>
                  <td>
                    {r.garis_batas
                      ? <span className="badge b-warn"><span className="dot" />Garis batas ({r.catatan_batas})</span>
                      : <span className={`badge ${TIPE_WARNA[r.tipe] ?? "b-frz"}`}><span className="dot" />{r.tipe}</span>}
                  </td>
                  <td>
                    {r.dirilis
                      ? <span className="badge b-ok"><span className="dot" />Dirilis</span>
                      : <span className="badge b-frz"><span className="dot" />Belum</span>}
                  </td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    {r.garis_batas ? (
                      <button className="btn btn-accent sm" onClick={() => setResolveRow(r)}>Tetapkan tipe</button>
                    ) : (
                      <div className="row" style={{ gap: 6, justifyContent: "flex-end" }}>
                        <button className="btn btn-ghost sm" onClick={() => unduhPdf(r)}>Unduh PDF</button>
                        {r.dirilis
                          ? <button className="btn btn-quiet sm" onClick={() => rilis(r, false)}>Tarik</button>
                          : <button className="btn btn-primary sm" onClick={() => rilis(r, true)}>Rilis</button>}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ResolveModal row={resolveRow} onClose={() => setResolveRow(null)} onDone={() => { setResolveRow(null); router.refresh(); }} />
    </div>
  );
}

function ResolveModal({ row, onClose, onDone }: { row: Row | null; onClose: () => void; onDone: () => void }) {
  const [tipe, setTipe] = useState("");
  const [loading, setLoading] = useState(false);
  if (!row) return null;

  // Kandidat tipe berdasarkan sumbu yang tidak seri
  const kandidat = tentukanKandidat(row);

  async function simpan() {
    if (!tipe) return;
    setLoading(true);
    await fetch("/api/admin/rilis", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ result_id: row!.id, tipe_final: tipe }),
    });
    setLoading(false);
    onDone();
  }

  return (
    <Modal open={!!row} onClose={onClose} title="Tetapkan tipe profil garis batas">
      <p style={{ fontSize: 13.5, lineHeight: 1.6, color: "var(--ink-2)", marginBottom: 8 }}>
        Peserta <b style={{ color: "var(--ink)" }}>{row.nama}</b> memiliki skor seri ({row.catatan_batas}),
        sehingga tipe tidak dapat ditentukan otomatis.
      </p>
      <div className="card" style={{ background: "var(--surface-2)", marginBottom: 16 }}>
        <div className="num" style={{ fontSize: 13 }}>
          O={row.total_o} · G={row.total_g} · D={row.total_d} · I={row.total_i}
        </div>
      </div>
      <div className="field" style={{ marginBottom: 18 }}>
        <label>Pilih tipe final</label>
        <select className="inp" value={tipe} onChange={(e) => setTipe(e.target.value)}>
          <option value="">Pilih tipe</option>
          {kandidat.map((k) => <option key={k} value={k}>{k}</option>)}
        </select>
        <span className="hint">Kandidat ditentukan dari sumbu yang tidak seri. Gunakan pertimbangan wawancara bila perlu.</span>
      </div>
      <div className="row" style={{ justifyContent: "flex-end", gap: 8 }}>
        <button className="btn btn-ghost" onClick={onClose}>Batal</button>
        <button className="btn btn-primary" onClick={simpan} disabled={!tipe || loading}>{loading ? <span className="spin" /> : "Tetapkan"}</button>
      </div>
    </Modal>
  );
}

function tentukanKandidat(row: Row): string[] {
  const seriOG = row.total_o === row.total_g;
  const seriDI = row.total_d === row.total_i;
  const resp = row.total_o > row.total_g ? "O" : row.total_o < row.total_g ? "G" : null;
  const aser = row.total_d > row.total_i ? "D" : row.total_d < row.total_i ? "I" : null;
  const combo: Record<string, string> = { OD: "Promotor", GD: "Controller", GI: "Analyzer", OI: "Supporter" };

  if (seriOG && !seriDI && aser) {
    // dua kandidat dari sisi responsivitas
    return [combo[`O${aser}`], combo[`G${aser}`]];
  }
  if (seriDI && !seriOG && resp) {
    return [combo[`${resp}D`], combo[`${resp}I`]];
  }
  // dua-duanya seri: semua empat mungkin
  return ["Promotor", "Controller", "Analyzer", "Supporter"];
}
