"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/Modal";

type Batch = { id: string; nama: string; status: string };
type Peserta = { id: string; nama: string; batchNama: string; status: string; aktif: boolean };

const STATUS_LABEL: Record<string, { txt: string; cls: string }> = {
  belum_mulai: { txt: "Belum mulai", cls: "b-frz" },
  sedang_mengerjakan: { txt: "Mengerjakan", cls: "b-warn" },
  selesai: { txt: "Selesai", cls: "b-ok" },
};

export function PesertaManager({ batches, peserta }: { batches: Batch[]; peserta: Peserta[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<"individual" | "massal" | "generate">("individual");
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("");

  const terlihat = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return peserta;
    return peserta.filter((p) => p.nama.toLowerCase().includes(q) || p.batchNama.toLowerCase().includes(q));
  }, [filter, peserta]);

  return (
    <div>
      <div className="spread" style={{ marginBottom: 28 }}>
        <div>
          <span className="subt">Peserta</span>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-1px", marginTop: 6 }}>Kelola akun peserta</h1>
          <p className="muted" style={{ fontSize: 14, marginTop: 4 }}>Buat kredensial login, tautkan ke batch, dan pantau status pengerjaan.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setOpen(true)} disabled={batches.length === 0}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
          Tambah peserta
        </button>
      </div>

      {batches.length === 0 && (
        <div className="alert al-warn" style={{ marginBottom: 20 }}>
          <span>Buat minimal satu batch terlebih dahulu sebelum menambahkan peserta.</span>
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--border)" }}>
          <input className="inp" style={{ maxWidth: 320 }} placeholder="Cari nama atau batch"
            value={filter} onChange={(e) => setFilter(e.target.value)} />
        </div>
        {terlihat.length === 0 ? (
          <div style={{ padding: "44px 20px", textAlign: "center" }}>
            <p className="muted" style={{ fontSize: 14 }}>{peserta.length === 0 ? "Belum ada peserta." : "Tidak ada yang cocok dengan pencarian."}</p>
          </div>
        ) : (
          <table className="tbl">
            <thead><tr><th>Nama</th><th>Batch</th><th>Status</th><th>Akun</th></tr></thead>
            <tbody>
              {terlihat.map((p) => {
                const st = STATUS_LABEL[p.status] ?? STATUS_LABEL.belum_mulai;
                return (
                  <tr key={p.id}>
                    <td style={{ color: "var(--ink)", fontWeight: 600 }}>{p.nama}</td>
                    <td>{p.batchNama}</td>
                    <td><span className={`badge ${st.cls}`}><span className="dot" />{st.txt}</span></td>
                    <td>{p.aktif
                      ? <span className="badge b-info"><span className="dot" />Aktif</span>
                      : <span className="badge b-dng"><span className="dot" />Nonaktif</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Tambah peserta" width={620}>
        <div className="tabs" style={{ marginBottom: 18 }}>
          <button className={`tabx ${tab === "individual" ? "active" : ""}`} onClick={() => setTab("individual")}
            style={tabStyle(tab === "individual")}>Satu per satu</button>
          <button className={`tabx ${tab === "massal" ? "active" : ""}`} onClick={() => setTab("massal")}
            style={tabStyle(tab === "massal")}>Tempel massal</button>
          <button className={`tabx ${tab === "generate" ? "active" : ""}`} onClick={() => setTab("generate")}
            style={tabStyle(tab === "generate")}>Generate otomatis</button>
        </div>

        {tab === "individual" && <FormIndividual batches={batches} onDone={() => { setOpen(false); router.refresh(); }} />}
        {tab === "massal" && <FormMassal batches={batches} onDone={() => { setOpen(false); router.refresh(); }} />}
        {tab === "generate" && <FormGenerate batches={batches} onDone={() => { setOpen(false); router.refresh(); }} />}
      </Modal>
    </div>
  );
}

function tabStyle(active: boolean): React.CSSProperties {
  return {
    border: "none", background: active ? "var(--surface)" : "transparent",
    color: active ? "var(--primary)" : "var(--ink-3)", fontWeight: 600, fontSize: 13,
    padding: "7px 13px", borderRadius: 8, boxShadow: active ? "var(--e1)" : "none", cursor: "pointer",
  };
}

function BatchSelect({ batches, value, onChange }:
  { batches: Batch[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="field">
      <label>Tautkan ke batch</label>
      <select className="inp" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Pilih batch</option>
        {batches.map((b) => <option key={b.id} value={b.id}>{b.nama}</option>)}
      </select>
    </div>
  );
}

function HasilRingkas({ r }: { r: { berhasil: number; total: number; detail: any[] } | null }) {
  if (!r) return null;
  const gagal = r.detail.filter((d) => !d.ok);
  return (
    <div className="alert al-ok" style={{ marginTop: 14, flexDirection: "column", alignItems: "stretch" }}>
      <span><span className="t">{r.berhasil} dari {r.total} akun dibuat</span></span>
      {gagal.length > 0 && (
        <div style={{ marginTop: 8, fontSize: 12.5 }}>
          <div style={{ fontWeight: 600, color: "var(--danger)", marginBottom: 4 }}>Gagal:</div>
          {gagal.map((g, i) => <div key={i}>{g.username || g.nama}: {g.pesan}</div>)}
        </div>
      )}
    </div>
  );
}

function FormIndividual({ batches, onDone }: { batches: Batch[]; onDone: () => void }) {
  const [batchId, setBatchId] = useState("");
  const [nama, setNama] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasil, setHasil] = useState<any>(null);

  async function simpan() {
    setError(null); setHasil(null);
    if (!batchId) { setError("Pilih batch."); return; }
    if (!nama.trim() || !username.trim() || !password.trim()) { setError("Lengkapi semua kolom."); return; }
    setLoading(true);
    const res = await fetch("/api/admin/peserta", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ batch_id: batchId, peserta: [{ nama, username, password }] }),
    });
    setLoading(false);
    const j = await res.json().catch(() => ({}));
    if (!res.ok) { setError(j.error || "Gagal."); return; }
    if (j.berhasil === 1) { onDone(); return; }
    setHasil(j);
  }

  return (
    <div className="stack" style={{ gap: 14 }}>
      {error && <div className="alert al-dng"><span>{error}</span></div>}
      <BatchSelect batches={batches} value={batchId} onChange={setBatchId} />
      <div className="field"><label>Nama lengkap</label>
        <input className="inp" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Budi Santoso" /></div>
      <div className="row" style={{ gap: 12 }}>
        <div className="field" style={{ flex: 1 }}><label>Username</label>
          <input className="inp" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="budi-01" /></div>
        <div className="field" style={{ flex: 1 }}><label>Password</label>
          <input className="inp" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="min. 6 karakter" /></div>
      </div>
      <HasilRingkas r={hasil} />
      <div className="row" style={{ justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
        <button className="btn btn-primary" onClick={simpan} disabled={loading}>{loading ? <span className="spin" /> : "Buat akun"}</button>
      </div>
    </div>
  );
}

function FormMassal({ batches, onDone }: { batches: Batch[]; onDone: () => void }) {
  const [batchId, setBatchId] = useState("");
  const [teks, setTeks] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasil, setHasil] = useState<any>(null);

  function parse() {
    // Format per baris: Nama, username, password  (dipisah koma atau tab)
    return teks.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
      const [nama, username, password] = l.split(/[,\t]/).map((s) => s.trim());
      return { nama, username, password };
    });
  }

  async function simpan() {
    setError(null); setHasil(null);
    if (!batchId) { setError("Pilih batch."); return; }
    const rows = parse();
    if (rows.length === 0) { setError("Tidak ada baris terbaca."); return; }
    setLoading(true);
    const res = await fetch("/api/admin/peserta", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ batch_id: batchId, peserta: rows }),
    });
    setLoading(false);
    const j = await res.json().catch(() => ({}));
    if (!res.ok) { setError(j.error || "Gagal."); return; }
    setHasil(j);
    if (j.berhasil === j.total) setTimeout(onDone, 900);
  }

  return (
    <div className="stack" style={{ gap: 14 }}>
      {error && <div className="alert al-dng"><span>{error}</span></div>}
      <BatchSelect batches={batches} value={batchId} onChange={setBatchId} />
      <div className="field">
        <label>Tempel daftar peserta</label>
        <textarea className="inp" rows={7} value={teks} onChange={(e) => setTeks(e.target.value)}
          placeholder={"Satu baris per peserta, dipisah koma:\nBudi Santoso, budi-01, rahasia123\nSiti Aminah, siti-02, rahasia456"}
          style={{ resize: "vertical", fontFamily: "var(--font-num)", fontSize: 12.5 }} />
        <span className="hint">Format tiap baris: Nama, username, password</span>
      </div>
      <HasilRingkas r={hasil} />
      <div className="row" style={{ justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
        <button className="btn btn-primary" onClick={simpan} disabled={loading}>{loading ? <span className="spin" /> : "Buat semua akun"}</button>
      </div>
    </div>
  );
}

function FormGenerate({ batches, onDone }: { batches: Batch[]; onDone: () => void }) {
  const [batchId, setBatchId] = useState("");
  const [jumlah, setJumlah] = useState(10);
  const [prefix, setPrefix] = useState("peserta");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasil, setHasil] = useState<any>(null);
  const [kredensial, setKredensial] = useState<{ nama: string; username: string; password: string }[]>([]);

  function acakPassword() {
    return Math.random().toString(36).slice(2, 8);
  }

  async function simpan() {
    setError(null); setHasil(null);
    if (!batchId) { setError("Pilih batch."); return; }
    if (jumlah < 1 || jumlah > 300) { setError("Jumlah antara 1 sampai 300."); return; }
    const rows = Array.from({ length: jumlah }, (_, i) => {
      const n = String(i + 1).padStart(2, "0");
      const username = `${prefix}-${n}`;
      const password = acakPassword();
      return { nama: `${prefix} ${n}`, username, password };
    });
    setLoading(true);
    const res = await fetch("/api/admin/peserta", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ batch_id: batchId, peserta: rows }),
    });
    setLoading(false);
    const j = await res.json().catch(() => ({}));
    if (!res.ok) { setError(j.error || "Gagal."); return; }
    setHasil(j);
    // Tampilkan kredensial yang berhasil agar admin bisa salin
    const berhasilUsernames = new Set(j.detail.filter((d: any) => d.ok).map((d: any) => d.username));
    setKredensial(rows.filter((r) => berhasilUsernames.has(r.username)));
  }

  function salin() {
    const txt = kredensial.map((k) => `${k.nama}\t${k.username}\t${k.password}`).join("\n");
    navigator.clipboard.writeText(`Nama\tUsername\tPassword\n${txt}`);
  }

  return (
    <div className="stack" style={{ gap: 14 }}>
      {error && <div className="alert al-dng"><span>{error}</span></div>}
      <BatchSelect batches={batches} value={batchId} onChange={setBatchId} />
      <div className="row" style={{ gap: 12 }}>
        <div className="field" style={{ flex: 1 }}><label>Jumlah akun</label>
          <input className="inp" type="number" min={1} max={300} value={jumlah}
            onChange={(e) => setJumlah(parseInt(e.target.value) || 0)} /></div>
        <div className="field" style={{ flex: 1 }}><label>Awalan username</label>
          <input className="inp" value={prefix} onChange={(e) => setPrefix(e.target.value.trim() || "peserta")} /></div>
      </div>
      <span className="hint">Akan dibuat username {prefix}-01 hingga {prefix}-{String(jumlah).padStart(2, "0")} dengan password acak.</span>

      <HasilRingkas r={hasil} />

      {kredensial.length > 0 && (
        <div className="card" style={{ background: "var(--surface-2)" }}>
          <div className="spread" style={{ marginBottom: 10 }}>
            <span className="subt" style={{ margin: 0 }}>Kredensial (salin sebelum menutup)</span>
            <button className="btn btn-ghost sm" onClick={salin}>Salin semua</button>
          </div>
          <div style={{ maxHeight: 180, overflow: "auto", fontFamily: "var(--font-num)", fontSize: 12 }}>
            {kredensial.map((k, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, padding: "3px 0" }}>
                <span>{k.nama}</span><span style={{ color: "var(--primary)" }}>{k.username}</span><span>{k.password}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="row" style={{ justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
        {kredensial.length > 0
          ? <button className="btn btn-primary" onClick={onDone}>Selesai</button>
          : <button className="btn btn-primary" onClick={simpan} disabled={loading}>{loading ? <span className="spin" /> : "Generate akun"}</button>}
      </div>
    </div>
  );
}
