import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { BatchDetailPanel } from "./ui";

export const dynamic = "force-dynamic";

export default async function BatchDetail({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: batch } = await supabase.from("batches").select("*").eq("id", params.id).single();
  if (!batch) notFound();

  const { data: peserta } = await supabase
    .from("profiles").select("id, nama, aktif").eq("role", "peserta").eq("batch_id", params.id);

  const { data: progress } = await supabase
    .from("participant_progress").select("peserta_id, status, jumlah_jawab").eq("batch_id", params.id);
  const progMap: Record<string, { status: string; jumlah: number }> = {};
  (progress ?? []).forEach((p) => { progMap[p.peserta_id] = { status: p.status, jumlah: p.jumlah_jawab }; });

  const daftar = (peserta ?? []).map((p) => ({
    ...p, status: progMap[p.id]?.status ?? "belum_mulai", jumlah: progMap[p.id]?.jumlah ?? 0,
  }));

  return (
    <div>
      <Link href="/admin/batch" className="btn btn-quiet sm" style={{ marginBottom: 16 }}>← Kembali ke daftar batch</Link>
      <BatchDetailPanel batch={batch as any} peserta={daftar as any} />
    </div>
  );
}
