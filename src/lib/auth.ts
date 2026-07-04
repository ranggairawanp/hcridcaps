import { createClient } from "@/lib/supabase/server";

/**
 * Memastikan pemanggil adalah admin aktif.
 * Mengembalikan user bila valid, atau null bila tidak berwenang.
 * Dipakai di awal setiap API route admin.
 */
export async function requireAdmin() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { user: null, supabase };

  const { data: profile } = await supabase
    .from("profiles").select("role, aktif").eq("id", user.id).single();

  if (profile?.role !== "admin" || !profile?.aktif) {
    return { user: null, supabase };
  }
  return { user, supabase };
}
