import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminSidebar } from "@/components/AdminSidebar";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Halaman login tidak memakai shell sidebar.
  const h = headers();
  const path = h.get("x-invoke-path") || h.get("x-pathname") || "";

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Bila belum login, biarkan halaman login yang menangani (route sendiri).
  // Middleware sudah melindungi rute admin lain.
  if (!user) {
    return <>{children}</>;
  }

  const { data: profile } = await supabase
    .from("profiles").select("nama, role").eq("id", user.id).single();

  if (profile?.role !== "admin") {
    redirect("/tes");
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--surface-2)" }}>
      <AdminSidebar nama={profile?.nama ?? "Admin"} />
      <main style={{ flex: 1, minWidth: 0, padding: "32px 40px 80px" }}>{children}</main>
    </div>
  );
}
