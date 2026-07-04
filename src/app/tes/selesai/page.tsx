import { Logo } from "@/components/Logo";

export default function Selesai() {
  return (
    <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "18px 28px", borderBottom: "1px solid var(--border)", background: "var(--surface)" }}>
        <Logo height={26} />
        <form action="/tes/logout" method="post">
          <button className="btn btn-quiet sm" type="submit">Keluar</button>
        </form>
      </header>

      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 28px" }}>
        <div style={{ maxWidth: 520, textAlign: "center" }}>
          <div style={{ width: 64, height: 64, margin: "0 auto 24px", borderRadius: "50%",
            background: "var(--success-tint)", display: "grid", placeItems: "center" }}>
            <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="var(--success)"
              strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-.8px" }}>Terima kasih, jawaban terkirim</h1>
          <p className="muted" style={{ fontSize: 14.5, lineHeight: 1.6, marginTop: 12 }}>
            Asesmen CAPS Anda sudah tersimpan dengan lengkap. Hasil akan ditinjau dan dirilis
            oleh fasilitator. Anda dapat menutup halaman ini.
          </p>
        </div>
      </div>
    </main>
  );
}
