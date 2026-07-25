import { useState, useEffect, useRef } from "react";
import { APP_VERSION, APP_NAME, APP_EDITION } from "../version";

// ─── Styles injected once — drives responsive visibility ──────
// Avoids window.innerWidth by using real CSS media queries.
const HEADER_CSS = `
  .blv-nav-desktop { display: flex; align-items: center; gap: 4px; }
  .blv-nav-link    { display: block; }
  .blv-launch-btn  { display: block; }
  .blv-hamburger   { display: none; }

  @media (max-width: 639px) {
    .blv-nav-link   { display: none; }
    .blv-launch-btn { display: none; }
    .blv-hamburger  { display: flex; }
  }
`;

// ─── Logo ─────────────────────────────────────────────────────
function Logo({ size = 36 }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 48 48"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${APP_NAME} logo`}
      focusable="false"
    >
      <rect width="48" height="48" rx="10" fill="#0f1226"/>
      <circle cx="24" cy="21" r="14" fill="#e8b84b"/>
      <circle cx="19" cy="16" r="4"  fill="rgba(255,255,255,0.32)"/>
      <text x="24" y="27" textAnchor="middle" fill="#0f1226"
            fontSize="15" fontWeight="900" fontFamily="Arial,sans-serif"
            aria-hidden="true">B</text>
      <circle cx="14" cy="40" r="4" fill="#e63946"/>
      <circle cx="24" cy="40" r="4" fill="#2d9e51"/>
      <circle cx="34" cy="40" r="4" fill="#1d7fc4"/>
    </svg>
  );
}

// ─── Nav links config ─────────────────────────────────────────
const NAV_LINKS = [
  { id: "landing",     label: "Home"        },
  { id: "dashboard",   label: "Dashboard"   },
  { id: "predictions", label: "Predictions" },
  { id: "football",    label: "⚽ Football"  },
  { id: "about",       label: "About"       },
  { id: "disclaimer",  label: "Disclaimer"  },
];

// ─── Header ───────────────────────────────────────────────────
export default function Header({ page, navigate, isDark, setIsDark }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef                 = useRef(null);
  const hamburgerRef            = useRef(null);
  const menuId                  = "blv-mobile-menu";

  // Close menu on outside click or Escape key
  useEffect(() => {
    if (!menuOpen) return;

    function handleKey(e) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        hamburgerRef.current?.focus();
      }
    }
    function handleClick(e) {
      if (
        menuRef.current      && !menuRef.current.contains(e.target) &&
        hamburgerRef.current && !hamburgerRef.current.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    }

        document.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClick);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClick);
    };
  }, [menuOpen]);

  // Close mobile menu whenever the active page changes
  useEffect(() => { setMenuOpen(false); }, [page]);

  const handleNav = (id) => {
    navigate(id);
    setMenuOpen(false);
    hamburgerRef.current?.focus();
  };

  // ── Theme tokens ──────────────────────────────────────────
  const bg          = isDark ? "#0f1226"                     : "#ffffff";
  const border      = isDark ? "rgba(255,255,255,0.07)"      : "rgba(0,0,0,0.08)";
  const text        = isDark ? "#f0f4ff"                     : "#1a1d2e";
  const textMuted   = isDark ? "#8a9bb8"                     : "#64748b";
  const accent      = "#e8b84b";
  const activeBg    = isDark ? "rgba(232,184,75,0.13)"       : "rgba(160,114,0,0.1)";
  const activeColor = isDark ? "#e8b84b"                     : "#a07200";
  const hoverBg     = isDark ? "rgba(255,255,255,0.05)"      : "rgba(0,0,0,0.04)";

  const navLinkStyle = (active) => ({
    padding: "7px 14px", borderRadius: 8, border: "none", cursor: "pointer",
    fontSize: 14, fontWeight: active ? 600 : 400,
    background: active ? activeBg    : "transparent",
    color:      active ? activeColor : textMuted,
    transition: "background 0.15s, color 0.15s",
    textDecoration: "none",
  });

  return (
    <>
      {/* Inject responsive CSS once */}
      <style>{HEADER_CSS}</style>

      <header
        style={{ background: bg, borderBottom: `1px solid ${border}`, position: "sticky", top: 0, zIndex: 100, backdropFilter: "blur(8px)" }}
      >
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 20px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>

          {/* ── Brand (home link) ── */}
          <button
            onClick={() => navigate("landing")}
            aria-label={`${APP_NAME} — go to home`}
            style={{ display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", cursor: "pointer", padding: 0, flexShrink: 0 }}
          >
            <Logo size={38} />
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: text, letterSpacing: "-0.02em", lineHeight: 1.1 }}>
                Bokamoso <span style={{ color: accent }}>LottoVision</span>
              </div>
              <div style={{ fontSize: 10, color: textMuted, letterSpacing: "0.04em", textTransform: "uppercase", marginTop: 1 }}>
                v{APP_VERSION} · {APP_EDITION}
              </div>
            </div>
          </button>

          {/* ── Desktop navigation ── */}
          <nav className="blv-nav-desktop" aria-label="Main navigation">

            {NAV_LINKS.map(({ id, label }) => {
              const active = page === id;
              return (
                <button
                  key={id}
                  className="blv-nav-link"
                  onClick={() => handleNav(id)}
                  aria-current={active ? "page" : undefined}
                  style={navLinkStyle(active)}
                  onMouseEnter={e => { if (!active) { e.currentTarget.style.background = hoverBg; e.currentTarget.style.color = text; }}}
                  onMouseLeave={e => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = textMuted; }}}
                >
                  {label}
                </button>
              );
            })}

            {/* Theme toggle */}
            <button
              onClick={() => setIsDark(v => !v)}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              style={{ marginLeft: 4, padding: "7px 12px", borderRadius: 8, border: `1px solid ${border}`, cursor: "pointer", background: "transparent", color: textMuted, fontSize: 13, transition: "all 0.15s" }}
            >
              {isDark ? "☀ Light" : "☾ Dark"}
            </button>

            {/* Launch App — hidden on mobile via CSS */}
            {page !== "dashboard" && (
              <button
                className="blv-launch-btn"
                onClick={() => handleNav("dashboard")}
                style={{ marginLeft: 4, padding: "8px 16px", borderRadius: 8, border: `1px solid ${accent}`, cursor: "pointer", background: accent, color: "#0f1226", fontSize: 13, fontWeight: 700 }}
              >
                Launch App
              </button>
            )}

            {/* Hamburger — visible on mobile via CSS */}
            <button
              ref={hamburgerRef}
              className="blv-hamburger"
              onClick={() => setMenuOpen(v => !v)}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              style={{ marginLeft: 4, padding: "7px 10px", borderRadius: 8, border: `1px solid ${border}`, cursor: "pointer", background: "transparent", color: text, fontSize: 18, alignItems: "center", justifyContent: "center" }}
            >
              {menuOpen ? "✕" : "☰"}
            </button>

          </nav>
        </div>

        {/* ── Mobile dropdown ── */}
        <div
          id={menuId}
          ref={menuRef}
          role="navigation"
          aria-label="Mobile navigation"
          hidden={!menuOpen}
          style={{
            background: bg,
            borderTop: `1px solid ${border}`,
            padding: menuOpen ? "12px 20px 16px" : 0,
            display: menuOpen ? "flex" : "none",
            flexDirection: "column",
            gap: 4,
          }}
        >
          {NAV_LINKS.map(({ id, label }) => {
            const active = page === id;
            return (
              <button
                key={id}
                onClick={() => handleNav(id)}
                aria-current={active ? "page" : undefined}
                style={{
                  padding: "10px 14px", borderRadius: 8, border: "none",
                  cursor: "pointer", fontSize: 15, textAlign: "left",
                  fontWeight: active ? 600 : 400,
                  background: active ? activeBg    : "transparent",
                  color:      active ? activeColor : text,
                }}
              >
                {label}
              </button>
            );
          })}

          {page !== "dashboard" && (
            <button
              onClick={() => handleNav("dashboard")}
              style={{ marginTop: 4, padding: "11px 14px", borderRadius: 8, border: "none", cursor: "pointer", background: accent, color: "#0f1226", fontSize: 15, fontWeight: 700, textAlign: "left" }}
            >
              Launch App →
            </button>
          )}
        </div>
      </header>
    </>
  );
}
