"use client";

import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" },
  { href: "/admin/batch", label: "Batch", icon: "M3 4h18v4H3zM3 10h18v4H3zM3 16h18v4H3z" },
  { href: "/admin/peserta", label: "Peserta", icon: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M16 3.5a3 3 0 0 1 0 9" },
  { href: "/admin/hasil", label: "Hasil & Laporan", icon: "M9 11l3 3 8-8M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" },
];

export function AdminSidebar({ nama }: { nama: string }) {
  const pathname = usePathname();
  const router = useRouter();

  const aktif = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  async function keluar() {
    await fetch("/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside style={s.side}>
      <div style={{ padding: "4px 10px 20px" }}>
        <Logo height={26} />
        <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase",
          color: "var(--ink-3)", marginTop: 8 }}>Panel Fasilitator</div>
      </div>

      <nav style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {NAV.map((n) => {
          const on = aktif(n.href);
          return (
            <button key={n.href} onClick={() => router.push(n.href)} style={{
              display: "flex", alignItems: "center", gap: 10, padding: "9px 11px", borderRadius: 8,
              border: "none", textAlign: "left", fontSize: 13, fontWeight: on ? 600 : 500,
              background: on ? "var(--primary-tint)" : "transparent",
              color: on ? "var(--primary)" : "var(--ink-2)", cursor: "pointer", width: "100%",
            }}>
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor"
                strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d={n.icon} />
              </svg>
              {n.label}
            </button>
          );
        })}
      </nav>

      <div style={{ marginTop: "auto", paddingTop: 20, borderTop: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 4px 12px" }}>
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: "var(--primary-tint)",
            color: "var(--primary)", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 13,
            border: "1px solid var(--primary-tint-2)" }}>
            {nama.slice(0, 2).toUpperCase()}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{nama}</div>
            <div style={{ fontSize: 11, color: "var(--ink-3)" }}>Admin</div>
          </div>
        </div>
        <button className="btn btn-quiet sm block" onClick={keluar}>Keluar</button>
      </div>
    </aside>
  );
}

const s: Record<string, React.CSSProperties> = {
  side: { width: 232, flex: "none", height: "100vh", position: "sticky", top: 0,
    borderRight: "1px solid var(--border)", background: "var(--surface)",
    padding: "22px 16px", display: "flex", flexDirection: "column" },
};
