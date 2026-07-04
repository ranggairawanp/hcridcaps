export function Logo({ height = 30 }: { height?: number }) {
  // Wordmark HCR.ID sederhana konsisten warna merek (biru + aksen oranye pada titik).
  return (
    <div style={{ display: "inline-flex", alignItems: "baseline", gap: 1,
      fontFamily: "var(--font-display)", fontWeight: 800, fontSize: height,
      letterSpacing: "-1px", lineHeight: 1, color: "var(--primary)" }}>
      <span>HCR</span>
      <span style={{ color: "var(--accent)" }}>.</span>
      <span>ID</span>
    </div>
  );
}

export function AppMark({ subtitle }: { subtitle?: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <Logo height={26} />
      {subtitle && (
        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".08em",
          textTransform: "uppercase", color: "var(--ink-3)" }}>{subtitle}</span>
      )}
    </div>
  );
}
