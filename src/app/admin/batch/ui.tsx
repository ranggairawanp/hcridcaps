"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/Modal";

export function BatchCreateButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [nama, setNama] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [mulai, setMulai] = useState("");
  const [selesai, setSelesai] = useState("");
  const [langsungAktif, setLangsungAktif] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function simpan() {
    setError(null);
    if (!nama.trim() || !mulai || !selesai) {
      setError("Nama, waktu mulai, dan waktu selesai wajib diisi.");
      return;
    }
    if (new Date(selesai) <= new Date(mulai)) {
      setError("Waktu selesai harus setelah waktu mulai.");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/admin/batch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nama, deskripsi,
        waktu_mulai: new Date(mulai).toISOString(),
        waktu_selesai: new Date(selesai).toISOString(),
        status: langsungAktif ? "aktif" : "draft",
      }),
    });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error || "Gagal membuat batch.");
      return;
    }
    setOpen(false);
    setNama(""); setDeskripsi(""); setMulai(""); setSelesai("");
    router.refresh();
  }

  return (
    <>
      <button className="btn btn-primary" onClick={() => setOpen(true)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
        Buat batch
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Buat batch baru">
        {error && <div className="alert al-dng" style={{ marginBottom: 16 }}><span>{error}</span></div>}
        <div className="stack" style={{ gap: 16 }}>
          <div className="field">
            <label>Nama batch</label>
            <input className="inp" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Batch Leadership Batch 1 - 2026" />
          </div>
          <div className="field">
            <label>Deskripsi (opsional)</label>
            <input className="inp" value={deskripsi} onChange={(e) => setDeskripsi(e.target.value)} placeholder="Peserta program pengembangan pemimpin" />
          </div>
          <div className="row" style={{ gap: 12 }}>
            <div className="field" style={{ flex: 1 }}>
              <label>Waktu mulai</label>
              <input className="inp" type="datetime-local" value={mulai} onChange={(e) => setMulai(e.target.value)} />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>Waktu selesai</label>
              <input className="inp" type="datetime-local" value={selesai} onChange={(e) => setSelesai(e.target.value)} />
            </div>
          </div>
          <label className="row" style={{ gap: 8, cursor: "pointer", fontSize: 13 }}>
            <input type="checkbox" checked={langsungAktif} onChange={(e) => setLangsungAktif(e.target.checked)}
              style={{ width: 17, height: 17, accentColor: "var(--primary)" }} />
            Aktifkan batch sekarang (peserta bisa mengerjakan dalam jendela waktu di atas)
          </label>
          <div className="row" style={{ justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
            <button className="btn btn-ghost" onClick={() => setOpen(false)}>Batal</button>
            <button className="btn btn-primary" onClick={simpan} disabled={loading}>
              {loading ? <span className="spin" /> : "Simpan batch"}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
