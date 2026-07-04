import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/Logo";
import { TesActions } from "./ui";

export const dynamic = "force-dynamic";

export default async function LandingPeserta() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/tes/login");

  const { data: profile } = await supabase
    .from("profiles").select("nama, batch_id").eq("id", user.id).single();

  // Ambil batch peserta
  const { data: batch } = profile?.batch_id
    ? await supabase.from("batches").select("*").eq("id", profile.batch_id).single()
    : { data: null };

  // Ambil progres & apakah sudah ada hasil final
  const { data: progress } = await supabase
    .from("participant_progress").select("*").eq("peserta_id", user.id).maybeSingle();
  const { count: sudahSelesai } = await supabase
    .from("results").select("*", { count: "exact", head: true }).eq("peserta_id", user.id);

  const now = new Date();
  const mulai = batch ? new Date(batch.waktu_mulai) : null;
  const selesai = batch ? new Date(batch.waktu_selesai) : null;
  const batchAktif = batch?.status === "aktif" && mulai && selesai && now >= mulai && now <= selesai;
  const belumBuka = batch && mulai && now < mulai;
  const sudahTutup = batch && ((selesai && now > selesai) || batch.status === "ditutup");
  const selesaiMengerjakan = (sudahSelesai ?? 0) > 0 || progress?.status === "selesai";

  const fmt = (d: Date) =>
    d.toLocaleString("id-ID", { dateStyle: "full", timeStyle: "short" });

  return (
    <main style={s.page}>
      <header style={s.header}>
        <Logo height={26} />
        <form action="/tes/logout" method="post">
          <button className="btn btn-quiet sm" type="submit">Keluar</button>
        </form>
      </header>

      <div style={s.body}>
        <div style={{ maxWidth: 620, width: "100%" }}>
          <span className="subt">Halo, {profile?.nama ?? "Peserta"}</span>
          <h1 style={s.title}>Selamat datang di asesmen CAPS</h1>
          <p className="muted" style={{ fontSize: 14.5, lineHeight: 1.6, marginTop: 8 }}>
            Anda akan menjawab 18 pasang pernyataan. Pada tiap nomor, pilih satu pernyataan
            yang paling menggambarkan diri Anda. Tidak ada jawaban benar atau salah, jawab
            secara spontan dan jujur agar hasilnya akurat.
          </p>

          {!batch && (
            <div className="alert al-warn" style={{ marginTop: 24 }}>
              <span>Anda belum ditautkan ke batch mana pun. Hubungi fasilitator penyelenggara.</span>
            </div>
          )}

          {batch && (
            <div className="card" style={{ marginTop: 24 }}>
              <div className="spread">
                <div>
                  <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16 }}>{batch.nama}</div>
                  {batch.deskripsi && <div className="muted" style={{ fontSize: 13, marginTop: 2 }}>{batch.deskripsi}</div>}
                </div>
                {batchAktif && <span className="badge b-ok"><span className="dot" />Sedang dibuka</span>}
                {belumBuka && <span className="badge b-info"><span className="dot" />Belum dibuka</span>}
                {sudahTutup && <span className="badge b-frz"><span className="dot" />Ditutup</span>}
              </div>

              <div style={{ height: 1, background: "var(--border)", margin: "14px 0" }} />

              <div className="row" style={{ gap: 24, fontSize: 13 }}>
                <div><span className="muted">Dibuka</span><br /><span className="num">{mulai && fmt(mulai)}</span></div>
                <div><span className="muted">Ditutup</span><br /><span className="num">{selesai && fmt(selesai)}</span></div>
              </div>
            </div>
          )}

          <div style={{ marginTop: 24 }}>
            <TesActions
              batchId={batch?.id ?? null}
              bisaKerjakan={!!batchAktif && !selesaiMengerjakan}
              belumBuka={!!belumBuka}
              sudahTutup={!!sudahTutup}
              selesaiMengerjakan={selesaiMengerjakan}
              sudahMulai={(progress?.jumlah_jawab ?? 0) > 0}
            />
          </div>
        </div>
      </div>
    </main>
  );
}

const s: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", display: "flex", flexDirection: "column" },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "18px 28px", borderBottom: "1px solid var(--border)", background: "var(--surface)" },
  body: { flex: 1, display: "flex", justifyContent: "center", padding: "48px 28px" },
  title: { fontSize: 30, fontWeight: 800, letterSpacing: "-1px", marginTop: 6 },
};
