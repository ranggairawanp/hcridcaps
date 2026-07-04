"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/Logo";

export default function LoginAdmin() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function masuk() {
    setError(null);
    if (!email.trim() || !password) {
      setError("Isi email dan password terlebih dahulu.");
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error || !data.user) {
      setLoading(false);
      setError("Email atau password salah.");
      return;
    }
    // Pastikan yang masuk memang admin
    const { data: profile } = await supabase
      .from("profiles").select("role").eq("id", data.user.id).single();
    setLoading(false);
    if (profile?.role !== "admin") {
      await supabase.auth.signOut();
      setError("Akun ini tidak memiliki akses admin.");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <main style={st.wrap}>
      <div style={st.box}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}>
          <Logo height={30} />
        </div>
        <div style={{ textAlign: "center", marginBottom: 26 }}>
          <span className="subt">Panel Admin</span>
          <h1 style={st.title}>Masuk ke ruang fasilitator</h1>
          <p className="muted" style={{ fontSize: 13, marginTop: 6 }}>
            Kelola batch, peserta, dan hasil asesmen CAPS.
          </p>
        </div>

        {error && (
          <div className="alert al-dng" style={{ marginBottom: 16 }} role="alert">
            <span>{error}</span>
          </div>
        )}

        <div className="stack" style={{ gap: 16 }}>
          <div className="field">
            <label htmlFor="e">Email</label>
            <input id="e" className="inp" type="email" autoComplete="username"
              value={email} onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && masuk()}
              placeholder="admin@hcr.id" />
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
      </div>
    </main>
  );
}

const st: Record<string, React.CSSProperties> = {
  wrap: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
    padding: "40px 24px", background: "var(--surface-2)" },
  box: { width: "100%", maxWidth: 400, background: "var(--surface)", border: "1px solid var(--border)",
    borderRadius: "var(--r-lg)", padding: "36px 32px", boxShadow: "var(--e3)" },
  title: { fontSize: 22, fontWeight: 800, letterSpacing: "-.5px", marginTop: 8 },
};
