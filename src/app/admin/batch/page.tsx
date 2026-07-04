import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { BatchCreateButton } from "./ui";

export const dynamic = "force-dynamic";

export default async function BatchList() {
  const supabase = createClient();
  const { data: batches } = await supabase
    .from("batches").select("*").order("created_at", { ascending: false });

  // Hitung peserta per batch
  const counts: Record<string, number> = {};
  if (batches && batches.length) {
    const { data: profs } = await supabase
      .from("profiles").select("batch_id").eq("role", "peserta");
    (profs ?? []).forEach((p) => {
      if (p.batch_id) counts[p.batch_id] = (counts[p.batch_id] ?? 0) + 1;
    });
  }

  const now = new Date();
  const fmt = (d: string) => new Date(d).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
  const statusBadge = (b: any) => {
    if (b.status === "ditutup") return <span className="badge b-frz"><span className="dot" />Ditutup</span>;
    if (b.status === "draft") return <span className="badge b-frz"><span className="dot" />Draft</span>;
    if (now < new Date(b.waktu_mulai)) return <span className="badge b-info"><span className="dot" />Terjadwal</span>;
    if (now > new Date(b.waktu_selesai)) return <span className="badge b-warn"><span className="dot" />Selesai</span>;
    return <span className="badge b-ok"><span className="dot" />Aktif</span>;
  };

  return (
    <div>
      <div className="spread" style={{ marginBottom: 28 }}>
        <div>
          <span className="subt">Batch</span>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-1px", marginTop: 6 }}>Kelola batch asesmen</h1>
          <p className="muted" style={{ fontSize: 14, marginTop: 4 }}>Setiap batch punya jendela waktu sendiri. Peserta hanya bisa mengerjakan saat batch-nya aktif.</p>
        </div>
        <BatchCreateButton />
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {(batches ?? []).length === 0 ? (
          <div style={{ padding: "48px 20px", textAlign: "center" }}>
            <p className="muted" style={{ fontSize: 14 }}>Belum ada batch. Buat batch pertama untuk mulai menjadwalkan asesmen.</p>
          </div>
        ) : (
          <table className="tbl">
            <thead>
              <tr><th>Nama batch</th><th>Peserta</th><th>Dibuka</th><th>Ditutup</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {(batches ?? []).map((b) => (
                <tr key={b.id}>
                  <td style={{ color: "var(--ink)", fontWeight: 600 }}>
                    {b.nama}
                    {b.deskripsi && <div className="muted" style={{ fontSize: 12, fontWeight: 400 }}>{b.deskripsi}</div>}
                  </td>
                  <td className="num">{counts[b.id] ?? 0}</td>
                  <td className="num">{fmt(b.waktu_mulai)}</td>
                  <td className="num">{fmt(b.waktu_selesai)}</td>
                  <td>{statusBadge(b)}</td>
                  <td style={{ textAlign: "right" }}>
                    <Link href={`/admin/batch/${b.id}`} className="btn btn-ghost sm">Kelola</Link>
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
