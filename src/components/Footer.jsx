import { APP_VERSION, APP_NAME, APP_EDITION, APP_HUB, APP_ORIGIN } from "../version";

// ─── Logo ─────────────────────────────────────────────────────
function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"
         role="img" aria-label={`${APP_NAME} logo`} focusable="false">
      <rect width="48" height="48" rx="10" fill="#0f1226"/>
      <circle cx="24" cy="21" r="14" fill="#e8b84b"/>
      <circle cx="19" cy="16" r="4"  fill="rgba(255,255,255,0.32)"/>
      <text x="24" y="27" textAnchor="middle" fill="#0f1226"
            fontSize="15" fontWeight="900" fontFamily="Arial,sans-serif" aria-hidden="true">B</text>
      <circle cx="14" cy="40" r="4" fill="#e63946"/>
      <circle cx="24" cy="40" r="4" fill="#2d9e51"/>
      <circle cx="34" cy="40" r="4" fill="#1d7fc4"/>
    </svg>
  );
}

const YEAR = new Date().getFullYear();

const NAV_COLS = [
  ["landing",     "Home"],
  ["dashboard",   "Dashboard"],
  ["predictions", "Predictions"],
  ["football",    "⚽ Football"],
  ["about",       "About"],
  ["disclaimer",  "Disclaimer"],
];

const TOOL_LINKS = [
  "Frequency Analysis", "Hot & Cold Numbers", "Pair Heatmap",
  "Gap Analysis", "Score Engine", "Intelligence Report",
  "Wheel Generator", "Historical Matcher",
  "Football H2H", "Match Intelligence", "Form Analysis",
];

export default function Footer({ navigate, isDark }) {
  const bg        = isDark ? "#080a16"                : "#f1f3fb";
  const border    = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.07)";
  const text      = isDark ? "#f0f4ff"                : "#1a1d2e";
  const textMuted = isDark ? "#6b7694"                : "#64748b";
  const accent    = isDark ? "#e8b84b"                : "#a07200";
  const linkHover = isDark ? "#f0f4ff"                : "#1a1d2e";

  const linkStyle = {
    background: "none", border: "none", cursor: "pointer",
    fontSize: 13, color: textMuted, padding: 0,
    textAlign: "left", transition: "color 0.15s",
  };

  const hoverOn  = (e) => { e.currentTarget.style.color = linkHover; };
  const hoverOff = (e) => { e.currentTarget.style.color = textMuted; };

  return (
    <footer style={{ background: bg, borderTop: `1px solid ${border}`, paddingTop: 48, paddingBottom: 24 }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 20px" }}>

        {/* ── Top grid ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 36, marginBottom: 40 }}>

          {/* Brand */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <Logo size={34} />
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, color: text, letterSpacing: "-0.01em" }}>
                  Bokamoso <span style={{ color: accent }}>LottoVision</span>
                </div>
                {/* Version pulled from centralized constant */}
                <div style={{ fontSize: 11, color: textMuted, marginTop: 1 }}>v{APP_VERSION} · {APP_EDITION}</div>
                <div style={{ fontSize: 11, color: accent, marginTop: 2, fontStyle: "italic" }}>🇱🇸 {APP_HUB} · {APP_ORIGIN}</div>
              </div>
            </div>
            <p style={{ fontSize: 13, color: textMuted, lineHeight: 1.7, maxWidth: 240 }}>
              AI-powered statistical analysis for lottery enthusiasts. Uncover patterns. Play responsibly.
            </p>
            <p style={{ fontSize: 12, color: accent, marginTop: 8, fontStyle: "italic" }}>
              "Bokamoso" — future in Setswana
            </p>
          </div>

          {/* Navigate */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: accent, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 14 }}>
              Navigate
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {NAV_COLS.map(([id, label]) => (
                <button key={id} onClick={() => navigate(id)} style={linkStyle}
                  onMouseEnter={hoverOn} onMouseLeave={hoverOff}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Tools */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: accent, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 14 }}>
              Analysis Tools
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {TOOL_LINKS.map(label => (
                <button key={label} onClick={() => navigate("dashboard")} style={linkStyle}
                  onMouseEnter={hoverOn} onMouseLeave={hoverOff}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Responsible play */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: accent, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 14 }}>
              Responsible Play
            </div>
            <div style={{ fontSize: 13, color: textMuted, lineHeight: 1.7 }}>
              <p style={{ marginBottom: 10 }}>
                Lottery draws are independent random events. No statistical analysis can predict outcomes or guarantee wins.
              </p>
              <p style={{ marginBottom: 10 }}>
                If gambling is causing you distress, please reach out for support.
              </p>
              <a
                href="https://www.responsiblegambling.org"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: accent, fontSize: 13, textDecoration: "none" }}
              >
                responsiblegambling.org →
              </a>
            </div>
          </div>
        </div>

        {/* ── Bottom bar ── */}
        <div style={{ borderTop: `1px solid ${border}`, paddingTop: 20, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <span style={{ fontSize: 12, color: textMuted }}>
            © {YEAR} {APP_NAME}. All rights reserved. Built for educational and entertainment purposes only.
          </span>
          <div style={{ display: "flex", gap: 16 }}>
            <button onClick={() => navigate("about")}      style={{ ...linkStyle, fontSize: 12 }} onMouseEnter={hoverOn} onMouseLeave={hoverOff}>About</button>
            <button onClick={() => navigate("disclaimer")} style={{ ...linkStyle, fontSize: 12 }} onMouseEnter={hoverOn} onMouseLeave={hoverOff}>Disclaimer</button>
          </div>
        </div>

      </div>
    </footer>
  );
}
