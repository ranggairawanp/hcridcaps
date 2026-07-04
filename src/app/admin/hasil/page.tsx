import { createClient } from "@/lib/supabase/server";
import { HasilManager } from "./ui";

export const dynamic = "force-dynamic";

export default async function HasilPage() {
  const supabase = createClient();

  const { data: results } = await supabase
    .from("results").select("*").order("waktu_selesai", { ascending: false });

  // Ambil nama peserta & batch
  const pesertaIds = Array.from(new Set((results ?? []).map((r) => r.peserta_id)));
  const batchIds = Array.from(new Set((results ?? []).map((r) => r.batch_id)));

  const [{ data: profs }, { data: batches }] = await Promise.all([
    pesertaIds.length ? supabase.from("profiles").select("id, nama").in("id", pesertaIds) : Promise.resolve({ data: [] as any }),
    batchIds.length ? supabase.from("batches").select("id, nama").in("id", batchIds) : Promise.resolve({ data: [] as any }),
  ]);

  const namaMap: Record<string, string> = {};
  (profs ?? []).forEach((p: any) => { namaMap[p.id] = p.nama; });
  const batchMap: Record<string, string> = {};
  (batches ?? []).forEach((b: any) => { batchMap[b.id] = b.nama; });

  const rows = (results ?? []).map((r) => ({
    ...r,
    nama: namaMap[r.peserta_id] ?? "-",
    batchNama: batchMap[r.batch_id] ?? "-",
  }));

  return <HasilManager rows={rows as any} />;
}
