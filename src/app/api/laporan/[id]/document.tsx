import React from "react";
import {
  Document, Page, Text, View, StyleSheet, Svg, Line, Circle, Rect, Path,
} from "@react-pdf/renderer";
import { KONTEN, KUADRAN, type TipeCaps } from "@/lib/konten-caps";

// Warna merek HCR.ID
const C = {
  primary: "#096cbf", primaryTint: "#e7f1fb", accent: "#f59300", accentTint: "#fff2dc",
  dark: "#10243a", ink: "#141a22", ink2: "#4d5868", ink3: "#7e8aa0",
  border: "#e3e8ef", surface2: "#f6f8fb", success: "#1f9d57",
};

const s = StyleSheet.create({
  page: { paddingTop: 44, paddingBottom: 54, paddingHorizontal: 48, fontSize: 10, color: C.ink, fontFamily: "Helvetica", lineHeight: 1.5 },
  brandbar: { position: "absolute", top: 0, left: 0, right: 0, height: 5, backgroundColor: C.primary },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22, borderBottomWidth: 1, borderBottomColor: C.border, paddingBottom: 14 },
  logo: { fontSize: 18, fontFamily: "Helvetica-Bold", color: C.primary },
  logoDot: { color: C.accent },
  eyebrow: { fontSize: 8, letterSpacing: 1, color: C.ink3, textTransform: "uppercase", fontFamily: "Helvetica-Bold" },
  h1: { fontSize: 22, fontFamily: "Helvetica-Bold", color: C.ink, marginTop: 3 },
  metaRow: { flexDirection: "row", gap: 26, marginTop: 12, marginBottom: 4 },
  metaLabel: { fontSize: 8, color: C.ink3, textTransform: "uppercase", letterSpacing: 0.5 },
  metaValue: { fontSize: 11, fontFamily: "Helvetica-Bold", color: C.ink, marginTop: 2 },
  typeBanner: { flexDirection: "row", alignItems: "center", backgroundColor: C.primaryTint, borderRadius: 10, padding: 16, marginTop: 16, marginBottom: 20 },
  typeName: { fontSize: 24, fontFamily: "Helvetica-Bold", color: C.primary },
  typePos: { fontSize: 9, color: C.ink2, marginTop: 2 },
  sectionTitle: { fontSize: 12, fontFamily: "Helvetica-Bold", color: C.ink, marginTop: 16, marginBottom: 8 },
  sectionAccent: { width: 22, height: 3, backgroundColor: C.accent, marginBottom: 8, borderRadius: 2 },
  para: { fontSize: 10, color: C.ink2, marginBottom: 6 },
  bullet: { flexDirection: "row", marginBottom: 3, paddingRight: 8 },
  bulletDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: C.primary, marginTop: 4.5, marginRight: 7 },
  bulletText: { fontSize: 9.5, color: C.ink2, flex: 1 },
  twoCol: { flexDirection: "row", gap: 20 },
  col: { flex: 1 },
  scoreRow: { flexDirection: "row", gap: 8, marginTop: 8 },
  scoreBox: { flex: 1, borderWidth: 1, borderColor: C.border, borderRadius: 8, padding: 8, alignItems: "center" },
  scoreLabel: { fontSize: 8, color: C.ink3, textTransform: "uppercase" },
  scoreVal: { fontSize: 18, fontFamily: "Helvetica-Bold", color: C.primary, marginTop: 2 },
  card: { borderWidth: 1, borderColor: C.border, borderRadius: 10, padding: 14, marginBottom: 10 },
  leaderCard: { backgroundColor: C.accentTint, borderWidth: 1, borderColor: "#f3d59f", borderRadius: 10, padding: 16, marginTop: 4 },
  leaderTitle: { fontSize: 12, fontFamily: "Helvetica-Bold", color: "#cf7406", marginBottom: 3 },
  leaderSub: { fontSize: 9, color: C.ink2, marginBottom: 10 },
  subhead: { fontSize: 9.5, fontFamily: "Helvetica-Bold", color: C.ink, marginTop: 8, marginBottom: 4 },
  footer: { position: "absolute", bottom: 24, left: 48, right: 48, flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: C.border, paddingTop: 8 },
  footerText: { fontSize: 7.5, color: C.ink3 },
});

function Bullets({ items }: { items: string[] }) {
  return (
    <View>
      {items.map((t, i) => (
        <View style={s.bullet} key={i}>
          <View style={s.bulletDot} />
          <Text style={s.bulletText}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

// Peta kuadran Merrill dengan posisi peserta ditandai
function Kuadran({ tipe }: { tipe: TipeCaps }) {
  const W = 260, H = 200, cx = W / 2, cy = H / 2;
  const pos = KUADRAN.posisi[tipe];
  const px = cx + pos.x * (W * 0.28);
  const py = cy - pos.y * (H * 0.28);
  const labelStyle = { fontSize: 7, fill: C.ink3 };

  return (
    <Svg width={W} height={H} style={{ marginTop: 6 }}>
      <Rect x={0} y={0} width={W} height={H} fill={C.surface2} rx={8} />
      {/* sumbu */}
      <Line x1={cx} y1={18} x2={cx} y2={H - 18} stroke={C.accent} strokeWidth={1.5} />
      <Line x1={18} y1={cy} x2={W - 18} y2={cy} stroke={C.primary} strokeWidth={1.5} />
      {/* label sumbu */}
      <Text x={cx - 24} y={13} style={labelStyle}>TASK FOCUS</Text>
      <Text x={cx - 26} y={H - 6} style={labelStyle}>PEOPLE FOCUS</Text>
      <Text x={20} y={cy - 5} style={labelStyle}>SUBMISSIVE</Text>
      <Text x={W - 62} y={cy - 5} style={labelStyle}>AGGRESSIVE</Text>
      {/* nama kuadran */}
      <Text x={30} y={40} style={{ fontSize: 8, fill: C.ink2 }}>Analyzer</Text>
      <Text x={W - 62} y={40} style={{ fontSize: 8, fill: C.ink2 }}>Controller</Text>
      <Text x={30} y={H - 30} style={{ fontSize: 8, fill: C.ink2 }}>Supporter</Text>
      <Text x={W - 60} y={H - 30} style={{ fontSize: 8, fill: C.ink2 }}>Promotor</Text>
      {/* penanda posisi peserta */}
      <Circle cx={px} cy={py} r={7} fill={C.primary} />
      <Circle cx={px} cy={py} r={12} fill={C.primary} fillOpacity={0.18} />
    </Svg>
  );
}

export interface DataLaporan {
  nama: string;
  batchNama: string;
  waktu: string;
  tipe: TipeCaps;
  totals: { O: number; G: number; D: number; I: number };
}

export function LaporanCaps({ data }: { data: DataLaporan }) {
  const k = KONTEN[data.tipe];

  return (
    <Document>
      {/* Halaman 1: profil & skor */}
      <Page size="A4" style={s.page}>
        <View style={s.brandbar} />
        <View style={s.header}>
          <View>
            <Text style={s.eyebrow}>Laporan Hasil Asesmen</Text>
            <Text style={s.h1}>C.A.P.S. Personal Style Inventory</Text>
          </View>
          <Text style={s.logo}>HCR<Text style={s.logoDot}>.</Text>ID</Text>
        </View>

        <View style={s.metaRow}>
          <View><Text style={s.metaLabel}>Nama</Text><Text style={s.metaValue}>{data.nama}</Text></View>
          <View><Text style={s.metaLabel}>Batch</Text><Text style={s.metaValue}>{data.batchNama}</Text></View>
          <View><Text style={s.metaLabel}>Tanggal</Text><Text style={s.metaValue}>{data.waktu}</Text></View>
        </View>

        <View style={s.typeBanner}>
          <View style={{ flex: 1 }}>
            <Text style={s.eyebrow}>Gaya Komunikasi</Text>
            <Text style={s.typeName}>{k.tipe}</Text>
            <Text style={s.typePos}>{k.posisi}</Text>
          </View>
          <Kuadran tipe={data.tipe} />
        </View>

        <Text style={s.para}>{k.ringkas}</Text>

        <View style={s.scoreRow}>
          {(["O", "G", "D", "I"] as const).map((d) => (
            <View style={s.scoreBox} key={d}>
              <Text style={s.scoreLabel}>Total {d}</Text>
              <Text style={s.scoreVal}>{data.totals[d]}</Text>
            </View>
          ))}
        </View>
        <Text style={{ fontSize: 8, color: C.ink3, marginTop: 6 }}>
          O dan G mengukur responsivitas (People vs Task). D dan I mengukur asertivitas (Aggressive vs Submissive).
        </Text>

        <View style={s.sectionAccent} />
        <Text style={s.sectionTitle}>Karakteristik utama</Text>
        <Bullets items={k.karakteristik} />

        <View style={s.twoCol}>
          <View style={s.col}>
            <Text style={s.sectionTitle}>Sifat produktif</Text>
            <Bullets items={k.sifatProduktif} />
          </View>
          <View style={s.col}>
            <Text style={s.sectionTitle}>Saran pengembangan diri</Text>
            <Bullets items={k.saranPengembangan} />
          </View>
        </View>

        <View style={s.footer}>
          <Text style={s.footerText}>HCR.ID - Developing Corporate Future Leader</Text>
          <Text style={s.footerText}>Gaya Komunikasi CAPS - halaman 1</Text>
        </View>
      </Page>

      {/* Halaman 2: situasi kerja & panduan atasan */}
      <Page size="A4" style={s.page}>
        <View style={s.brandbar} />
        <View style={s.header}>
          <View>
            <Text style={s.eyebrow}>{data.nama} - {k.tipe}</Text>
            <Text style={s.h1}>Lingkungan kerja & pendekatan</Text>
          </View>
          <Text style={s.logo}>HCR<Text style={s.logoDot}>.</Text>ID</Text>
        </View>

        <View style={s.twoCol}>
          <View style={s.col}>
            <Text style={s.sectionTitle}>Situasi yang mendukung prestasi</Text>
            <Bullets items={k.situasiMendukung} />
          </View>
          <View style={s.col}>
            <Text style={s.sectionTitle}>Yang menghambat kinerja</Text>
            <Bullets items={k.penghambat} />
          </View>
        </View>

        <View style={s.leaderCard}>
          <Text style={s.leaderTitle}>Panduan bagi atasan dan rekan kerja</Text>
          <Text style={s.leaderSub}>
            Cara mendekati, berkomunikasi, dan membangun relasi dengan {data.nama} sesuai gaya {k.tipe}.
          </Text>

          <Text style={s.subhead}>Cara mengajukan pertanyaan</Text>
          <Bullets items={k.caraBertanya} />

          <Text style={s.subhead}>Cara memberikan tugas</Text>
          <Bullets items={k.caraMemberiTugas} />

          <Text style={s.subhead}>Membangun relasi</Text>
          <Text style={s.bulletText}>{k.caraMembangunRelasi}</Text>
        </View>

        <View style={s.footer}>
          <Text style={s.footerText}>HCR.ID - Developing Corporate Future Leader</Text>
          <Text style={s.footerText}>Gaya Komunikasi CAPS - halaman 2</Text>
        </View>
      </Page>
    </Document>
  );
}
