/**
 * PerformanceTracker.jsx — Bokamoso LottoVision v1.1.0-beta
 * Compact panel embedded in the Dashboard to quickly log results
 * and see the best match for the current suggestion set.
 * (The full predictions management lives in PredictionManager.jsx)
 */
import { useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";

function getBallColor(n) {
  if (n <= 9)  return "#e63946"; if (n <= 19) return "#1d7fc4";
  if (n <= 29) return "#2d9e51"; if (n <= 39) return "#d97b00";
  if (n <= 49) return "#8e44ad"; if (n <= 59) return "#0891b2";
  return "#be185d";
}

function Ball({ n, size = 26, highlight = false }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: highlight ? "#e8b84b" : getBallColor(n),
      color: highlight ? "#0f1226" : "#fff",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: Math.round(size * 0.36), fontWeight: 700,
      fontFamily: "monospace", flexShrink: 0,
      outline: highlight ? "2px solid #e8b84b" : "none", outlineOffset: 1,
    }}>{n}</div>
  );
}

export default function PerformanceTracker({ isDark, lotteryId, suggestions = [], t }) {
  const resultsKey = `blv-results-${lotteryId}`;
  const [results, setResults] = useLocalStorage(resultsKey, []);
  const [input,   setInput]   = useState("");
  const [date,    setDate]    = useState(new Date().toISOString().slice(0, 10));
  const [error,   setError]   = useState("");
  const [show,    setShow]    = useState(false);

  const inputSt = {
    padding: "7px 11px", borderRadius: 7,
    border: `1px solid ${isDark ? "rgba(255,255,255,0.13)" : "rgba(0,0,0,0.12)"}`,
    background: isDark ? "rgba(255,255,255,0.06)" : "#f8f9fc",
    color: t.text, fontSize: 13, outline: "none",
  };

  const addResult = () => {
    const nums = input.split(/[,\s]+/).map(Number).filter((n) => !isNaN(n) && n >= 1);
    if (nums.length < 2) { setError("Enter at least 2 valid numbers."); return; }
    setResults((prev) => [
      ...prev,
      { id: Date.now(), date, numbers: [...new Set(nums)].sort((a, b) => a - b) }
    ]);
    setInput(""); setError("");
  };

  // Best match between current suggestions and any logged result
  const bestMatch = suggestions.length > 0
    ? results.reduce((best, res) => {
        const hit = suggestions.filter((n) => res.numbers.includes(n));
        return hit.length > (best?.count ?? 0)
          ? { count: hit.length, date: res.date, nums: res.numbers, hitSet: new Set(hit) }
          : best;
      }, null)
    : null;

  const btnG  = { padding: "7px 14px", borderRadius: 7, cursor: "pointer", fontSize: 12, fontWeight: 600, background: t.accentBg, border: `1px solid ${t.accentBorder}`, color: t.accent };
  const btnGh = { padding: "7px 12px", borderRadius: 7, cursor: "pointer", fontSize: 12, background: "transparent", border: `1px solid ${t.cardBorder}`, color: t.textDim };

  return (
    <div style={{ background: t.card, border: `1px solid ${t.cardBorder}`, borderRadius: 14, padding: "16px 18px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: show ? 14 : 0 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: t.text }}>📊 Performance Tracker</div>
          <div style={{ fontSize: 12, color: t.textMuted, marginTop: 2 }}>
            {results.length} result{results.length !== 1 ? "s" : ""} logged
            {bestMatch ? ` · Best match: ${bestMatch.count} number${bestMatch.count !== 1 ? "s" : ""}` : ""}
          </div>
        </div>
        <button onClick={() => setShow((v) => !v)} style={{ ...btnGh, fontSize: 12 }}>
          {show ? "Hide" : "Log Result"}
        </button>
      </div>

      {show && (
        <>
          {/* Add form */}
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 10 }}>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ ...inputSt, width: 150 }} />
            <input value={input} onChange={(e) => { setInput(e.target.value); setError(""); }}
              onKeyDown={(e) => e.key === "Enter" && addResult()}
              placeholder="Actual draw numbers…"
              style={{ ...inputSt, flex: "1 1 180px" }} />
            <button onClick={addResult} style={btnG}>Add</button>
          </div>
          {error && <div style={{ fontSize: 12, color: "#f87171", marginBottom: 8 }}>{error}</div>}

          {/* Best match against current suggestion */}
          {bestMatch && suggestions.length > 0 && (
            <div style={{ padding: "10px 12px", borderRadius: 8, background: t.accentBg, border: `1px solid ${t.accentBorder}`, marginBottom: 10 }}>
              <div style={{ fontSize: 12, color: t.accent, fontWeight: 600, marginBottom: 6 }}>
                Best match for current suggestion — {bestMatch.count} number{bestMatch.count !== 1 ? "s" : ""} · {bestMatch.date}
              </div>
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap", alignItems: "center" }}>
                {bestMatch.nums.map((n) => <Ball key={n} n={n} size={24} highlight={bestMatch.hitSet.has(n)} />)}
                <span style={{ fontSize: 11, color: t.textMuted, marginLeft: 6 }}>Gold = matched</span>
              </div>
            </div>
          )}

          {/* Recent results */}
          {results.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <div style={{ fontSize: 11, color: t.textMuted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 2 }}>Recent results</div>
              {[...results].reverse().slice(0, 5).map((res) => {
                const hit = suggestions.filter((n) => res.numbers.includes(n));
                return (
                  <div key={res.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", borderBottom: `1px solid ${t.rowBorder}` }}>
                    <span style={{ fontSize: 11, color: t.textMuted, minWidth: 88, flexShrink: 0 }}>{res.date}</span>
                    <div style={{ display: "flex", gap: 3, flex: 1 }}>
                      {res.numbers.map((n) => <Ball key={n} n={n} size={22} highlight={hit.includes(n)} />)}
                    </div>
                    {hit.length > 0 && <span style={{ fontSize: 11, color: t.accent, fontWeight: 600, whiteSpace: "nowrap" }}>{hit.length} hit</span>}
                    <button onClick={() => setResults((p) => p.filter((r) => r.id !== res.id))}
                      style={{ background: "none", border: "none", color: t.textMuted, cursor: "pointer", fontSize: 15, padding: "0 3px", opacity: 0.4, lineHeight: 1 }}
                      onMouseEnter={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.color = "#f87171"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.opacity = "0.4"; e.currentTarget.style.color = t.textMuted; }}>×</button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
