import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";

// Rilis laporan dan/atau tetapkan tipe final untuk profil garis batas.
// Body: { result_id, dirilis?, tipe_final? }
export async function PATCH(req: Request) {
  const { user } = await requireAdmin();
  if (!user) return NextResponse.json({ error: "Tidak berwenang." }, { status: 403 });

  const { result_id, dirilis, tipe_final } = await req.json().catch(() => ({}));
  if (!result_id) return NextResponse.json({ error: "Hasil tidak valid." }, { status: 400 });

  const updates: Record<string, any> = {};
  if (typeof dirilis === "boolean") updates.dirilis = dirilis;
  if (tipe_final && ["Promotor", "Controller", "Analyzer", "Supporter"].includes(tipe_final)) {
    // Fasilitator menetapkan tipe final untuk profil garis batas.
    updates.tipe = tipe_final;
    updates.garis_batas = false;
  }
  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Tidak ada perubahan." }, { status: 400 });
  }

  const admin = createAdminClient();
  const { error } = await admin.from("results").update(updates).eq("id", result_id);
  if (error) return NextResponse.json({ error: "Gagal memperbarui hasil." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
