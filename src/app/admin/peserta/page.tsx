import { createClient } from "@/lib/supabase/server";
import { PesertaManager } from "./ui";

export const dynamic = "force-dynamic";

export default async function PesertaPage() {
  const supabase = createClient();

  const { data: batches } = await supabase
    .from("batches").select("id, nama, status").order("created_at", { ascending: false });

  const { data: peserta } = await supabase
    .from("profiles").select("id, nama, batch_id, aktif").eq("role", "peserta")
    .order("created_at", { ascending: false });

  const { data: progress } = await supabase
    .from("participant_progress").select("peserta_id, status, jumlah_jawab");

  const progMap: Record<string, { status: string; jumlah: number }> = {};
  (progress ?? []).forEach((p) => { progMap[p.peserta_id] = { status: p.status, jumlah: p.jumlah_jawab }; });

  const batchMap: Record<string, string> = {};
  (batches ?? []).forEach((b) => { batchMap[b.id] = b.nama; });

  return (
    <PesertaManager
      batches={(batches ?? []) as any}
      peserta={(peserta ?? []).map((p) => ({
        ...p,
        batchNama: p.batch_id ? batchMap[p.batch_id] ?? "-" : "-",
        status: progMap[p.id]?.status ?? "belum_mulai",
      })) as any}
    />
  );
}
