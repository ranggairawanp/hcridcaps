"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Batch = {
  id: string; nama: string; deskripsi: string | null;
  waktu_mulai: string; waktu_selesai: string; status: string;
};
type Peserta = { id: string; nama: string; aktif: boolean; status: string; jumlah: number };

const STATUS_LABEL: Record<string, { txt: string; cls: string }> = {
  belum_mulai: { txt: "Belum mulai", cls: "b-frz" },
  sedang_mengerjakan: { txt: "Mengerjakan", cls: "b-warn" },
  selesai: { txt: "Selesai", cls: "b-ok" },
};

function toLocalInput(iso: string) {
  const d = new Date(iso);
  const off = d.getTimezoneOffset();
  const local = new Date(d.getTime() - off * 60000);
  return local.toISOString().slice(0, 16);
}

export function BatchDetailPanel({ batch, peserta }: { batch: Batch; peserta: Peserta[] }) {
  const router = useRouter();
  const [status, setStatus] = useState(batch.status);
  const [mulai, setMulai] = useState(toLocalInput(batch.waktu_mulai));
  const [selesai, setSelesai] = useState(toLocalInput(batch.waktu_selesai));
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ t: "ok" | "err"; s: string } | null>(null);

  const selesaiCount = peserta.filter((p) => p.status === "selesai").length;

  async function simpan() {
    setMsg(null);
    if (new Date(selesai) <= new Date(mulai)) { setMsg({ t: "err", s: "Waktu selesai harus setelah waktu mulai." }); return; }
    setSaving(true);
    const res = await fetch("/api/admin/batch", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: batch.id, status,
        waktu_mulai: new Date(mulai).toISOString(),
        waktu_selesai: new Date(selesai).toISOString(),
      }),
    });
    setSaving(false);
    if (!res.ok) { const j = await res.json().catch(() => ({})); setMsg({ t: "err", s: j.error || "Gagal menyimpan." }); return; }
    setMsg({ t: "ok", s: "Perubahan tersimpan." });
    router.refresh();
  }

  return (
    <div>
      <header style={{ marginBottom: 24 }}>
        <span className="subt">Batch</span>
        <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-.8px", marginTop: 6 }}>{batch.nama}</h1>
        {batch.deskripsi && <p className="muted" style={{ fontSize: 14, marginTop: 4 }}>{batch.deskripsi}</p>}
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 14, marginBottom: 28 }}>
        <div className="kpi"><div className="kl">Peserta</div><div className="kv">{peserta.length}</div></div>
        <div className="kpi green"><div className="kl">Selesai</div><div className="kv">{selesaiCount}</div></div>
        <div className="kpi amber"><div className="kl">Belum selesai</div><div className="kv">{peserta.length - selesaiCount}</div></div>
      </div>

      <div className="card" style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Pengaturan jadwal & status</h2>
        {msg && <div className={`alert ${msg.t === "ok" ? "al-ok" : "al-dng"}`} style={{ marginBottom: 16 }}><span>{msg.s}</span></div>}
        <div className="row" style={{ gap: 14, alignItems: "flex-end" }}>
          <div className="field" style={{ flex: 1, minWidth: 180 }}>
            <label>Waktu mulai</label>
            <input className="inp" type="datetime-local" value={mulai} onChange={(e) => setMulai(e.target.value)} />
          </div>
          <div className="field" style={{ flex: 1, minWidth: 180 }}>
            <label>Waktu selesai</label>
            <input className="inp" type="datetime-local" value={selesai} onChange={(e) => setSelesai(e.target.value)} />
          </div>
          <div className="field" style={{ flex: 1, minWidth: 150 }}>
            <label>Status</label>
            <select className="inp" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="draft">Draft</option>
              <option value="aktif">Aktif</option>
              <option value="ditutup">Ditutup</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={simpan} disabled={saving}>{saving ? <span className="spin" /> : "Simpan"}</button>
        </div>
        <p className="hint" style={{ marginTop: 12 }}>
          Peserta hanya dapat mengerjakan ketika status Aktif dan waktu berada dalam rentang di atas.
        </p>
      </div>

      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 14 }}>Peserta di batch ini</h2>
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {peserta.length === 0 ? (
          <div style={{ padding: "40px 20px", textAlign: "center" }}>
            <p className="muted" style={{ fontSize: 14 }}>Belum ada peserta di batch ini. Tambahkan lewat menu Peserta.</p>
          </div>
        ) : (
          <table className="tbl">
            <thead><tr><th>Nama</th><th>Progres</th><th>Status</th></tr></thead>
            <tbody>
              {peserta.map((p) => {
                const st = STATUS_LABEL[p.status] ?? STATUS_LABEL.belum_mulai;
                return (
                  <tr key={p.id}>
                    <td style={{ color: "var(--ink)", fontWeight: 600 }}>{p.nama}</td>
                    <td className="num">{p.jumlah}/18</td>
                    <td><span className={`badge ${st.cls}`}><span className="dot" />{st.txt}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
