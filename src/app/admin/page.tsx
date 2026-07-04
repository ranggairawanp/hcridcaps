import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const supabase = createClient();

  const [{ count: totalPeserta }, { count: totalBatch }, { data: batches }, { count: totalHasil }] =
    await Promise.all([
      supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "peserta"),
      supabase.from("batches").select("*", { count: "exact", head: true }),
      supabase.from("batches").select("*").order("created_at", { ascending: false }).limit(5),
      supabase.from("results").select("*", { count: "exact", head: true }),
    ]);

  const now = new Date();
  const batchAktif = (batches ?? []).filter((b) => {
    return b.status === "aktif" && now >= new Date(b.waktu_mulai) && now <= new Date(b.waktu_selesai);
  }).length;

  const fmt = (d: string) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

  const statusBadge = (b: any) => {
    if (b.status === "ditutup") return <span className="badge b-frz"><span className="dot" />Ditutup</span>;
    if (b.status === "draft") return <span className="badge b-frz"><span className="dot" />Draft</span>;
    if (now < new Date(b.waktu_mulai)) return <span className="badge b-info"><span className="dot" />Terjadwal</span>;
    if (now > new Date(b.waktu_selesai)) return <span className="badge b-warn"><span className="dot" />Selesai</span>;
    return <span className="badge b-ok"><span className="dot" />Aktif</span>;
  };

  return (
    <div>
      <header style={{ marginBottom: 28 }}>
        <span className="subt">Dashboard</span>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-1px", marginTop: 6 }}>Ringkasan penyelenggaraan</h1>
        <p className="muted" style={{ fontSize: 14, marginTop: 4 }}>Pantau batch, peserta, dan hasil asesmen CAPS di satu tempat.</p>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 32 }}>
        <div className="kpi">
          <div className="kl">Total peserta</div>
          <div className="kv">{totalPeserta ?? 0}</div>
          <div className="ks">akun terdaftar</div>
        </div>
        <div className="kpi green">
          <div className="kl">Batch aktif</div>
          <div className="kv">{batchAktif}</div>
          <div className="ks">sedang berjalan</div>
        </div>
        <div className="kpi amber">
          <div className="kl">Total batch</div>
          <div className="kv">{totalBatch ?? 0}</div>
          <div className="ks">seluruh periode</div>
        </div>
        <div className="kpi">
          <div className="kl">Asesmen selesai</div>
          <div className="kv">{totalHasil ?? 0}</div>
          <div className="ks">hasil terkumpul</div>
        </div>
      </div>

      <div className="spread" style={{ marginBottom: 14 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700 }}>Batch terbaru</h2>
        <Link href="/admin/batch" className="btn btn-ghost sm">Kelola batch</Link>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {(batches ?? []).length === 0 ? (
          <div style={{ padding: "40px 20px", textAlign: "center" }}>
            <p className="muted" style={{ fontSize: 14 }}>Belum ada batch. Mulai dengan membuat batch pertama Anda.</p>
            <Link href="/admin/batch" className="btn btn-primary sm" style={{ marginTop: 14 }}>Buat batch</Link>
          </div>
        ) : (
          <table className="tbl">
            <thead>
              <tr><th>Nama batch</th><th>Dibuka</th><th>Ditutup</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {(batches ?? []).map((b) => (
                <tr key={b.id}>
                  <td style={{ color: "var(--ink)", fontWeight: 600 }}>{b.nama}</td>
                  <td className="num">{fmt(b.waktu_mulai)}</td>
                  <td className="num">{fmt(b.waktu_selesai)}</td>
                  <td>{statusBadge(b)}</td>
                  <td style={{ textAlign: "right" }}>
                    <Link href={`/admin/batch/${b.id}`} className="btn btn-quiet sm">Kelola</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
