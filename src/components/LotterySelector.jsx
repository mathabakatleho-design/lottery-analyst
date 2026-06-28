import { useState, useEffect, useRef } from "react";
import { LOTTERIES_BY_COUNTRY } from "../data/lotteries";

export default function LotterySelector({ current, onSelect, onClose, isDark }) {
  const [query, setQuery] = useState("");
  const searchRef = useRef(null);

  const t = {
    overlay:    "rgba(0,0,0,0.7)",
    bg:         isDark ? "#0f1226"                 : "#ffffff",
    border:     isDark ? "rgba(255,255,255,0.08)"  : "rgba(0,0,0,0.1)",
    text:       isDark ? "#f0f4ff"                 : "#1a1d2e",
    textMuted:  isDark ? "#6b7694"                 : "#64748b",
    accent:     isDark ? "#e8b84b"                 : "#a07200",
    accentBg:   isDark ? "rgba(232,184,75,0.12)"   : "rgba(160,114,0,0.08)",
    accentBdr:  isDark ? "rgba(232,184,75,0.35)"   : "rgba(160,114,0,0.35)",
    inputBg:    isDark ? "rgba(255,255,255,0.06)"  : "#f5f7fb",
    inputBdr:   isDark ? "rgba(255,255,255,0.12)"  : "rgba(0,0,0,0.12)",
    cardBg:     isDark ? "rgba(255,255,255,0.03)"  : "#f8f9fc",
    cardHov:    isDark ? "rgba(255,255,255,0.07)"  : "#eef0f8",
    sectionLbl: isDark ? "rgba(255,255,255,0.04)"  : "rgba(0,0,0,0.03)",
  };

  useEffect(() => {
    searchRef.current?.focus();
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const q = query.toLowerCase().trim();
  const filtered = Object.entries(LOTTERIES_BY_COUNTRY).reduce((acc, [country, list]) => {
    const hits = q
      ? list.filter((l) =>
          l.name.toLowerCase().includes(q) ||
          l.fullName.toLowerCase().includes(q) ||
          country.toLowerCase().includes(q)
        )
      : list;
    if (hits.length) acc[country] = hits;
    return acc;
  }, {});

  return (
    <div
      role="dialog" aria-modal="true" aria-label="Select lottery"
      onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 300, background: t.overlay, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: 16, width: "100%", maxWidth: 560, maxHeight: "85vh", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 28px 72px rgba(0,0,0,0.55)" }}
      >
        {/* Header */}
        <div style={{ padding: "18px 20px 12px", borderBottom: `1px solid ${t.border}`, display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexShrink: 0 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: t.text }}>Select Lottery</h2>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: t.textMuted }}>
              Active: <span style={{ color: t.accent, fontWeight: 600 }}>{current.flag} {current.name}</span>
            </p>
          </div>
          <button onClick={onClose} aria-label="Close" style={{ background: "none", border: `1px solid ${t.border}`, borderRadius: 8, color: t.textMuted, fontSize: 20, cursor: "pointer", padding: "1px 10px", lineHeight: 1 }}>×</button>
        </div>

        {/* Search */}
        <div style={{ padding: "10px 20px", borderBottom: `1px solid ${t.border}`, flexShrink: 0 }}>
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search lotteries or countries…"
            aria-label="Search lotteries"
            style={{ width: "100%", padding: "9px 13px", borderRadius: 8, border: `1px solid ${t.inputBdr}`, background: t.inputBg, color: t.text, fontSize: 14, outline: "none", boxSizing: "border-box" }}
          />
        </div>

        {/* List */}
        <div style={{ overflowY: "auto", padding: "10px 20px 20px" }}>
          {Object.keys(filtered).length === 0 && (
            <p style={{ textAlign: "center", color: t.textMuted, fontSize: 14, padding: "28px 0" }}>
              No results for "{query}"
            </p>
          )}

          {Object.entries(filtered).map(([country, list]) => (
            <div key={country} style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: t.accent, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>
                {list[0].flag} {country}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                {list.map((lottery) => {
                  const active = lottery.id === current.id;
                  return (
                    <button
                      key={lottery.id}
                      onClick={() => { onSelect(lottery); onClose(); }}
                      aria-pressed={active}
                      style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 14px", borderRadius: 10, cursor: "pointer", background: active ? t.accentBg : t.cardBg, border: `1px solid ${active ? t.accentBdr : t.border}`, textAlign: "left", width: "100%", transition: "background 0.1s" }}
                      onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = t.cardHov; }}
                      onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = t.cardBg; }}
                    >
                      <span style={{ width: 10, height: 10, borderRadius: "50%", background: lottery.color, flexShrink: 0, boxShadow: `0 0 6px ${lottery.color}88` }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: active ? 700 : 500, color: active ? t.accent : t.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {lottery.name}
                        </div>
                        <div style={{ fontSize: 12, color: t.textMuted, marginTop: 2 }}>
                          Pick {lottery.pick} from 1–{lottery.max}
                          {lottery.hasBonusBall ? ` + bonus 1–${lottery.bonusMax}` : ""}
                          {" · "}{lottery.drawDays.length === 7 ? "Daily" : lottery.drawDays.join(" / ")}
                        </div>
                      </div>
                      {active && <span style={{ fontSize: 12, color: t.accent, fontWeight: 700, flexShrink: 0 }}>✓ Active</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
