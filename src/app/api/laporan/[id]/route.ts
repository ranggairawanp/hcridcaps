import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import { LaporanCaps, type DataLaporan } from "./document";
import type { TipeCaps } from "@/lib/konten-caps";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const { user } = await requireAdmin();
  if (!user) return NextResponse.json({ error: "Tidak berwenang." }, { status: 403 });

  const admin = createAdminClient();
  const { data: result } = await admin.from("results").select("*").eq("id", params.id).single();
  if (!result) return NextResponse.json({ error: "Hasil tidak ditemukan." }, { status: 404 });

  // Profil garis batas belum boleh dicetak sebelum tipe ditetapkan
  if (result.garis_batas) {
    return NextResponse.json({ error: "Tetapkan tipe final untuk profil garis batas sebelum mengunduh laporan." }, { status: 409 });
  }

  const [{ data: prof }, { data: batch }] = await Promise.all([
    admin.from("profiles").select("nama").eq("id", result.peserta_id).single(),
    admin.from("batches").select("nama").eq("id", result.batch_id).single(),
  ]);

  const data: DataLaporan = {
    nama: prof?.nama ?? "Peserta",
    batchNama: batch?.nama ?? "-",
    waktu: new Date(result.waktu_selesai).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }),
    tipe: result.tipe as TipeCaps,
    totals: { O: result.total_o, G: result.total_g, D: result.total_d, I: result.total_i },
  };

  const doc = React.createElement(LaporanCaps, { data }) as React.ReactElement<
    import("@react-pdf/renderer").DocumentProps
  >;
  const buffer = await renderToBuffer(doc);
  const namaFile = `Laporan-CAPS-${data.nama.replace(/\s+/g, "-")}.pdf`;

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${namaFile}"`,
    },
  });
}
