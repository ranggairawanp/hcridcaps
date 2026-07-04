"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/Logo";

export default function LoginPeserta() {
  const router = useRouter();
  const supabase = createClient();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Username peserta dipetakan ke email internal agar cocok dgn Supabase Auth.
  const toEmail = (u: string) => `${u.trim().toLowerCase()}@peserta.caps.local`;

  async function masuk() {
    setError(null);
    if (!username.trim() || !password) {
      setError("Isi username dan password terlebih dahulu.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: toEmail(username),
      password,
    });
    setLoading(false);
    if (error) {
      setError("Username atau password salah. Periksa kembali kredensial dari fasilitator.");
      return;
    }
    router.push("/tes");
    router.refresh();
  }

  return (
    <main style={styles.wrap}>
      {/* Panel identitas */}
      <section style={styles.brandPanel}>
        <div style={styles.brandInner}>
          <Logo height={34} />
          <h1 style={styles.brandTitle}>C.A.P.S.<br />Personal Style Inventory</h1>
          <p style={styles.brandLead}>
            Asesmen gaya komunikasi untuk memahami cara Anda berinteraksi,
            mengambil keputusan, dan bekerja bersama tim.
          </p>
          <div style={styles.quadWrap} aria-hidden>
            {["Controller", "Promotor", "Analyzer", "Supporter"].map((t) => (
              <span key={t} style={styles.quadChip}>{t}</span>
            ))}
          </div>
        </div>
        <p style={styles.brandFoot}>HCR.ID · Developing Corporate Future Leader</p>
      </section>

      {/* Panel form */}
      <section style={styles.formPanel}>
        <div style={styles.formBox}>
          <span className="subt">Masuk Peserta</span>
          <h2 style={styles.formTitle}>Mulai asesmen Anda</h2>
          <p className="muted" style={{ marginTop: 4, marginBottom: 24, fontSize: 13 }}>
            Gunakan username dan password yang diberikan fasilitator.
          </p>

          {error && (
            <div className="alert al-dng" style={{ marginBottom: 16 }} role="alert">
              <span>{error}</span>
            </div>
          )}

          <div className="stack" style={{ gap: 16 }}>
            <div className="field">
              <label htmlFor="u">Username</label>
              <input id="u" className="inp" autoComplete="username"
                value={username} onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && masuk()}
                placeholder="mis. peserta-01" />
            </div>
            <div className="field">
              <label htmlFor="p">Password</label>
              <input id="p" className="inp" type="password" autoComplete="current-password"
                value={password} onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && masuk()}
                placeholder="••••••••" />
            </div>
            <button className="btn btn-primary lg block" onClick={masuk} disabled={loading}>
              {loading ? <span className="spin" /> : "Masuk"}
            </button>
          </div>

          <p className="hint" style={{ marginTop: 18 }}>
            Lupa kredensial? Hubungi fasilitator atau admin penyelenggara.
          </p>
        </div>
      </section>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrap: { display: "grid", gridTemplateColumns: "1.1fr 1fr", minHeight: "100vh" },
  brandPanel: {
    background: "linear-gradient(160deg, var(--dark) 0%, #0c1c30 60%, var(--primary-700) 140%)",
    color: "#fff", padding: "48px 52px", display: "flex", flexDirection: "column",
    justifyContent: "space-between", position: "relative", overflow: "hidden",
  },
  brandInner: { position: "relative", zIndex: 1, maxWidth: 440 },
  brandTitle: { fontSize: 40, fontWeight: 800, letterSpacing: "-1.4px", lineHeight: 1.05, margin: "40px 0 0", color: "#fff" },
  brandLead: { fontSize: 15, lineHeight: 1.6, color: "#c3d3e6", marginTop: 18, maxWidth: 400 },
  quadWrap: { display: "flex", flexWrap: "wrap", gap: 8, marginTop: 32 },
  quadChip: {
    fontSize: 12.5, fontWeight: 600, color: "#dbe7f4",
    border: "1px solid rgba(255,255,255,.18)", background: "rgba(255,255,255,.06)",
    borderRadius: 999, padding: "6px 14px",
  },
  brandFoot: { position: "relative", zIndex: 1, fontSize: 12, color: "#8ba3bf", margin: 0 },
  formPanel: { display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 32px", background: "var(--surface)" },
  formBox: { width: "100%", maxWidth: 380 },
  formTitle: { fontSize: 26, fontWeight: 800, letterSpacing: "-.6px", marginTop: 8 },
};
