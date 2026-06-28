/**
 * PredictionManager.jsx — Bokamoso LottoVision v1.1.0-beta
 * ─────────────────────────────────────────────────────────────
 * Full-page Predictions view: save, tag, note, delete, export,
 * and track predictions against actual draw results.
 */
import { useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";

// ── Helpers ───────────────────────────────────────────────────
function getBallColor(n) {
  if (n <= 9)  return "#e63946";
  if (n <= 19) return "#1d7fc4";
  if (n <= 29) return "#2d9e51";
  if (n <= 39) return "#d97b00";
  if (n <= 49) return "#8e44ad";
  if (n <= 59) return "#0891b2";
  return "#be185d";
}

function Ball({ n, size = 30, highlight = false, faded = false }) {
  const bg = faded
    ? "rgba(255,255,255,0.07)"
    : highlight ? "#e8b84b" : getBallColor(n);
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: bg,
      color: highlight ? "#0f1226" : faded ? "rgba(255,255,255,0.3)" : "#fff",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: Math.round(size * 0.36), fontWeight: 700,
      fontFamily: "monospace", flexShrink: 0, userSelect: "none",
      border: faded ? "1px solid rgba(255,255,255,0.12)" : "none",
      outline: highlight ? "2px solid #e8b84b" : "none", outlineOffset: 1,
    }}>{n}</div>
  );
}

const STRATEGY_LABELS = {
  "most-frequent":  "Most Frequent",
  "least-frequent": "Least Frequent",
  "balanced":       "Balanced Mix",
  "score-based":    "Score-Based",
  "manual":         "Manual Entry",
};

const TAG_OPTIONS = ["Hot pick", "Cold pick", "Balanced", "Lucky feel", "System wheel", "Favourite"];

const MATCH_COLORS = { 6:"#ffd700", 5:"#ef4444", 4:"#e8b84b", 3:"#4ade80", 2:"#60a5fa" };

// ── Component ─────────────────────────────────────────────────
export default function PredictionManager({ isDark, lotteryId, lotteryName, lotteryPick }) {
  const predsKey    = `blv-predictions-${lotteryId}`;
  const resultsKey  = `blv-results-${lotteryId}`;

  const [predictions,  setPredictions,  clearPredictions]  = useLocalStorage(predsKey,   []);
  const [actualResults, setActualResults]                   = useLocalStorage(resultsKey, []);

  const [view,         setView]        = useState("predictions"); // "predictions" | "results" | "tracker"
  const [expandedId,   setExpandedId]  = useState(null);
  const [editingId,    setEditingId]   = useState(null);
  const [noteText,     setNoteText]    = useState("");
  const [resultInput,  setResultInput] = useState("");
  const [resultDate,   setResultDate]  = useState(new Date().toISOString().slice(0, 10));
  const [resultError,  setResultError] = useState("");
  const [confirmClear, setConfirmClear]= useState(false);
  const [filterTag,    setFilterTag]   = useState("all");

  // ── Theme ─────────────────────────────────────────────────
  const t = {
    bg:        isDark ? "#0b0d1a"                : "#eef0f8",
    surface:   isDark ? "#0f1226"               : "#ffffff",
    card:      isDark ? "rgba(255,255,255,0.03)" : "#ffffff",
    border:    isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.09)",
    text:      isDark ? "#f0f4ff"               : "#1a1d2e",
    textMuted: isDark ? "#6b7694"               : "#64748b",
    textDim:   isDark ? "#8a9bb8"               : "#475569",
    accent:    isDark ? "#e8b84b"               : "#a07200",
    accentBg:  isDark ? "rgba(232,184,75,0.10)" : "rgba(160,114,0,0.07)",
    accentBdr: isDark ? "rgba(232,184,75,0.3)"  : "rgba(160,114,0,0.3)",
    rowBdr:    isDark ? "rgba(255,255,255,0.05)": "rgba(0,0,0,0.06)",
    inputBg:   isDark ? "rgba(255,255,255,0.06)": "#f8f9fc",
    inputBdr:  isDark ? "rgba(255,255,255,0.12)": "rgba(0,0,0,0.12)",
    danger:    "#f87171",
  };

  const btnG  = { padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600, background: t.accentBg, border: `1px solid ${t.accentBdr}`, color: t.accent };
  const btnGh = { padding: "7px 13px", borderRadius: 8, cursor: "pointer", fontSize: 13, background: "transparent", border: `1px solid ${t.border}`, color: t.textDim };
  const inputSt = { padding: "8px 12px", borderRadius: 7, border: `1px solid ${t.inputBdr}`, background: t.inputBg, color: t.text, fontSize: 13, outline: "none" };
  const tabSt = (id) => ({
    padding: "8px 18px", borderRadius: 8, cursor: "pointer", fontSize: 14,
    fontWeight: view === id ? 600 : 400,
    background: view === id ? t.accentBg : "transparent",
    color: view === id ? t.accent : t.textMuted,
    border: `1px solid ${view === id ? t.accentBdr : "transparent"}`,
  });

  // ── Prediction actions ────────────────────────────────────
  const deletePrediction = (id) => setPredictions((p) => p.filter((x) => x.id !== id));

  const toggleTag = (id, tag) =>
    setPredictions((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const tags = p.tags ?? [];
        return { ...p, tags: tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag] };
      })
    );

  const saveNote = (id) => {
    setPredictions((prev) => prev.map((p) => (p.id === id ? { ...p, note: noteText } : p)));
    setEditingId(null);
  };

  const exportCSV = () => {
    const header = "id,savedAt,lottery,strategy,numbers,note,tags";
    const rows = predictions.map((p) =>
      `${p.id},"${p.savedAt}","${p.lotteryName}","${STRATEGY_LABELS[p.strategy] ?? p.strategy}","${p.numbers.join(" ")}","${(p.note ?? "").replace(/"/g, "'")}","${(p.tags ?? []).join("|")}"`
    );
    const blob = new Blob([header + "\n" + rows.join("\n")], { type: "text/csv" });
    const url  = URL.createObjectURL(blob);
    const a    = Object.assign(document.createElement("a"), { href: url, download: `predictions-${lotteryId}.csv` });
    a.click(); URL.revokeObjectURL(url);
  };

  // ── Actual results actions ────────────────────────────────
  const addActualResult = () => {
    const nums = resultInput.split(/[,\s]+/).map(Number).filter((n) => !isNaN(n) && n >= 1);
    if (nums.length < 2) { setResultError("Enter at least 2 valid numbers."); return; }
    setActualResults((prev) => [
      ...prev,
      { id: Date.now(), date: resultDate, numbers: [...new Set(nums)].sort((a, b) => a - b) }
    ]);
    setResultInput(""); setResultError("");
  };

  const deleteResult = (id) => setActualResults((prev) => prev.filter((r) => r.id !== id));

  // ── Match analysis ────────────────────────────────────────
  const matchData = predictions.map((pred) => {
    const matches = actualResults
      .map((res) => {
        const hit = pred.numbers.filter((n) => res.numbers.includes(n));
        return { resultId: res.id, date: res.date, resultNums: res.numbers, matchCount: hit.length, hitSet: new Set(hit) };
      })
      .filter((m) => m.matchCount >= 2)
      .sort((a, b) => b.matchCount - a.matchCount);
    return { ...pred, matches, best: matches[0] ?? null };
  });

  // ── Stats ─────────────────────────────────────────────────
  const totalPreds  = predictions.length;
  const totalResults= actualResults.length;
  const withMatch   = matchData.filter((p) => p.best).length;
  const avgBest     = totalPreds > 0
    ? (matchData.reduce((s, p) => s + (p.best?.matchCount ?? 0), 0) / totalPreds).toFixed(1)
    : "—";

  // ── Filtered predictions ──────────────────────────────────
  const visiblePreds = filterTag === "all"
    ? predictions
    : predictions.filter((p) => (p.tags ?? []).includes(filterTag));

  // ─────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", background: t.bg, color: t.text, fontFamily: "system-ui,-apple-system,sans-serif", paddingBottom: 64 }}>

      {/* ── Page header ── */}
      <div style={{ background: t.surface, borderBottom: `1px solid ${t.border}`, padding: "20px 24px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
            <div>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em", color: t.text }}>
                📋 Predictions
              </h1>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: t.textMuted }}>
                {lotteryName} · {totalPreds} saved · {totalResults} results logged
              </p>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {totalPreds > 0 && <button onClick={exportCSV} style={btnGh}>Export CSV</button>}
              {totalPreds > 0 && (confirmClear
                ? <button onClick={() => { clearPredictions(); setConfirmClear(false); }} style={{ ...btnGh, color: t.danger, borderColor: t.danger }}>Confirm clear all</button>
                : <button onClick={() => setConfirmClear(true)} style={{ ...btnGh, color: t.danger }}>Clear all</button>
              )}
            </div>
          </div>

          {/* Stats bar */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px,1fr))", gap: 8 }}>
            {[["Saved", totalPreds], ["Results", totalResults], ["Matched", withMatch], ["Avg Best Match", avgBest]].map(([label, val]) => (
              <div key={label} style={{ background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)", border: `1px solid ${t.border}`, borderRadius: 10, padding: "10px 14px" }}>
                <div style={{ fontSize: 10, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 3 }}>{label}</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: t.accent }}>{val}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Tab nav ── */}
      <div style={{ background: t.surface, borderBottom: `1px solid ${t.border}`, padding: "0 24px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", gap: 4, overflowX: "auto", scrollbarWidth: "none" }}>
          {[["predictions","My Predictions"], ["results","Actual Results"], ["tracker","Match Tracker"]].map(([id, label]) => (
            <button key={id} onClick={() => setView(id)} style={{ ...tabSt(id), borderRadius: 0, borderBottom: view === id ? `2px solid ${t.accent}` : "2px solid transparent", padding: "14px 18px" }}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "20px 20px 0" }}>

        {/* ══ Predictions tab ══ */}
        {view === "predictions" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* Tag filter */}
            {predictions.length > 0 && (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                <span style={{ fontSize: 12, color: t.textMuted }}>Filter:</span>
                {["all", ...TAG_OPTIONS].map((tag) => {
                  const active = filterTag === tag;
                  return (
                    <button key={tag} onClick={() => setFilterTag(tag)}
                      style={{ padding: "3px 11px", borderRadius: 99, fontSize: 12, cursor: "pointer", background: active ? t.accentBg : "transparent", border: `1px solid ${active ? t.accentBdr : t.border}`, color: active ? t.accent : t.textMuted }}>
                      {tag === "all" ? "All" : tag}
                    </button>
                  );
                })}
              </div>
            )}

            {visiblePreds.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 20px", border: `1px dashed ${t.border}`, borderRadius: 14 }}>
                <div style={{ fontSize: 44, marginBottom: 14 }}>🎯</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: t.text, marginBottom: 8 }}>No predictions yet</div>
                <div style={{ fontSize: 13, color: t.textMuted, lineHeight: 1.7, maxWidth: 360, margin: "0 auto" }}>
                  Go to the <strong style={{ color: t.accent }}>Dashboard</strong>, generate a suggestion, then click <strong style={{ color: t.accent }}>Save Prediction</strong>.
                </div>
              </div>
            ) : (
              [...visiblePreds].reverse().map((pred) => {
                const expanded = expandedId === pred.id;
                const matchInfo = matchData.find((m) => m.id === pred.id);
                const best = matchInfo?.best ?? null;
                return (
                  <div key={pred.id} style={{ background: t.card, border: `1px solid ${best ? t.accentBdr : t.border}`, borderRadius: 12, overflow: "hidden" }}>
                    {/* Row */}
                    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", flexWrap: "wrap" }}>
                      <div style={{ display: "flex", gap: 5 }}>
                        {pred.numbers.map((n) => <Ball key={n} n={n} size={28} />)}
                      </div>
                      <div style={{ flex: 1, minWidth: 80 }}>
                        <div style={{ fontSize: 12, color: t.accent, fontWeight: 600 }}>{STRATEGY_LABELS[pred.strategy] ?? pred.strategy}</div>
                        <div style={{ fontSize: 11, color: t.textMuted, marginTop: 2 }}>
                          {new Date(pred.savedAt).toLocaleDateString("en-GB", { day:"2-digit", month:"short", year:"numeric" })}
                        </div>
                      </div>
                      {best && (
                        <span style={{ fontSize: 12, fontWeight: 700, color: MATCH_COLORS[best.matchCount] ?? t.accent, padding: "2px 9px", borderRadius: 99, background: t.accentBg, border: `1px solid ${t.accentBdr}`, whiteSpace: "nowrap" }}>
                          {best.matchCount} matched
                        </span>
                      )}
                      <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                        <button onClick={() => setExpandedId(expanded ? null : pred.id)} aria-expanded={expanded} style={{ ...btnGh, fontSize: 11, padding: "5px 10px" }}>
                          {expanded ? "Close" : "Details"}
                        </button>
                        <button onClick={() => deletePrediction(pred.id)}
                          style={{ background: "none", border: "none", color: t.textMuted, cursor: "pointer", fontSize: 18, padding: "0 4px", lineHeight: 1, opacity: 0.45 }}
                          onMouseEnter={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.color = t.danger; }}
                          onMouseLeave={(e) => { e.currentTarget.style.opacity = "0.45"; e.currentTarget.style.color = t.textMuted; }}>×</button>
                      </div>
                    </div>

                    {/* Expanded */}
                    {expanded && (
                      <div style={{ padding: "12px 14px 14px", borderTop: `1px solid ${t.rowBdr}` }}>
                        {/* Tags */}
                        <div style={{ fontSize: 11, fontWeight: 700, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 7 }}>Tags</div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 14 }}>
                          {TAG_OPTIONS.map((tag) => {
                            const active = (pred.tags ?? []).includes(tag);
                            return (
                              <button key={tag} onClick={() => toggleTag(pred.id, tag)} aria-pressed={active}
                                style={{ padding: "3px 10px", borderRadius: 99, fontSize: 12, cursor: "pointer", background: active ? t.accentBg : "transparent", border: `1px solid ${active ? t.accentBdr : t.border}`, color: active ? t.accent : t.textDim }}>
                                {tag}
                              </button>
                            );
                          })}
                        </div>
                        {/* Note */}
                        <div style={{ fontSize: 11, fontWeight: 700, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Note</div>
                        {editingId === pred.id ? (
                          <div style={{ display: "flex", gap: 7 }}>
                            <input value={noteText} onChange={(e) => setNoteText(e.target.value)}
                              onKeyDown={(e) => e.key === "Enter" && saveNote(pred.id)}
                              placeholder="Add a personal note…" autoFocus
                              style={{ ...inputSt, flex: 1 }} />
                            <button onClick={() => saveNote(pred.id)} style={btnG}>Save</button>
                            <button onClick={() => setEditingId(null)} style={btnGh}>Cancel</button>
                          </div>
                        ) : (
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <span style={{ fontSize: 13, color: pred.note ? t.textDim : t.textMuted, fontStyle: pred.note ? "normal" : "italic", flex: 1 }}>
                              {pred.note || "No note added yet."}
                            </span>
                            <button onClick={() => { setEditingId(pred.id); setNoteText(pred.note ?? ""); }} style={{ ...btnGh, fontSize: 11, padding: "5px 10px" }}>
                              {pred.note ? "Edit" : "Add note"}
                            </button>
                          </div>
                        )}
                        {/* Best match preview */}
                        {best && (
                          <div style={{ marginTop: 14 }}>
                            <div style={{ fontSize: 11, fontWeight: 700, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>
                              Best match — {best.date}
                            </div>
                            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", alignItems: "center" }}>
                              {best.resultNums.map((n) => <Ball key={n} n={n} size={24} highlight={best.hitSet.has(n)} />)}
                              <span style={{ fontSize: 11, color: t.textMuted, marginLeft: 6 }}>({best.matchCount} matched, gold)</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ══ Actual Results tab ══ */}
        {view === "results" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* Add form */}
            <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: "16px 18px" }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: t.textDim, marginBottom: 12 }}>Log Actual Draw Result</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input type="date" value={resultDate} onChange={(e) => setResultDate(e.target.value)} style={{ ...inputSt, width: 160 }} />
                <input value={resultInput} onChange={(e) => { setResultInput(e.target.value); setResultError(""); }}
                  onKeyDown={(e) => e.key === "Enter" && addActualResult()}
                  placeholder={`Enter ${lotteryPick} numbers, e.g. 5 12 23 34 41 6`}
                  style={{ ...inputSt, flex: "1 1 220px" }} />
                <button onClick={addActualResult} style={btnG}>Add Result</button>
              </div>
              {resultError && <div style={{ fontSize: 12, color: t.danger, marginTop: 6 }}>{resultError}</div>}
            </div>

            {actualResults.length === 0 ? (
              <div style={{ textAlign: "center", padding: "48px 20px", border: `1px dashed ${t.border}`, borderRadius: 14 }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📅</div>
                <div style={{ fontSize: 15, fontWeight: 600, color: t.text, marginBottom: 6 }}>No results logged yet</div>
                <div style={{ fontSize: 13, color: t.textMuted }}>Enter the actual draw numbers above to start tracking performance.</div>
              </div>
            ) : (
              [...actualResults].reverse().map((res) => (
                <div key={res.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 14px", background: t.card, border: `1px solid ${t.border}`, borderRadius: 10, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 12, color: t.textMuted, minWidth: 92, flexShrink: 0 }}>{res.date}</span>
                  <div style={{ display: "flex", gap: 4, flex: 1, flexWrap: "wrap" }}>
                    {res.numbers.map((n) => <Ball key={n} n={n} size={26} />)}
                  </div>
                  <button onClick={() => deleteResult(res.id)}
                    style={{ background: "none", border: "none", color: t.textMuted, cursor: "pointer", fontSize: 18, padding: "0 4px", opacity: 0.45, lineHeight: 1 }}
                    onMouseEnter={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.color = t.danger; }}
                    onMouseLeave={(e) => { e.currentTarget.style.opacity = "0.45"; e.currentTarget.style.color = t.textMuted; }}>×</button>
                </div>
              ))
            )}
          </div>
        )}

        {/* ══ Match Tracker tab ══ */}
        {view === "tracker" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {totalPreds === 0 ? (
              <div style={{ textAlign: "center", padding: "48px 20px", border: `1px dashed ${t.border}`, borderRadius: 14, color: t.textMuted, fontSize: 13 }}>
                Save some predictions and log actual results to see your match performance here.
              </div>
            ) : (
              matchData.map((pred) => (
                <div key={pred.id} style={{ background: t.card, border: `1px solid ${pred.best ? t.accentBdr : t.border}`, borderRadius: 12, overflow: "hidden" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 14px", flexWrap: "wrap" }}>
                    <div style={{ display: "flex", gap: 4 }}>{pred.numbers.map((n) => <Ball key={n} n={n} size={24} />)}</div>
                    <div style={{ flex: 1 }}>
                      <span style={{ fontSize: 12, color: t.accent, fontWeight: 600 }}>{STRATEGY_LABELS[pred.strategy] ?? "Saved"}</span>
                      <span style={{ fontSize: 11, color: t.textMuted, marginLeft: 8 }}>{new Date(pred.savedAt).toLocaleDateString("en-GB")}</span>
                    </div>
                    {pred.best
                      ? <span style={{ fontSize: 12, fontWeight: 700, color: MATCH_COLORS[pred.best.matchCount] ?? t.accent, padding: "2px 9px", borderRadius: 99, background: t.accentBg, border: `1px solid ${t.accentBdr}`, whiteSpace: "nowrap" }}>
                          Best: {pred.best.matchCount}/{pred.numbers.length} matched
                        </span>
                      : <span style={{ fontSize: 11, color: t.textMuted }}>No matches yet</span>
                    }
                  </div>
                  {pred.best && (
                    <div style={{ padding: "8px 14px 12px", borderTop: `1px solid ${t.rowBdr}`, background: isDark ? "rgba(232,184,75,0.03)" : "rgba(160,114,0,0.03)" }}>
                      <div style={{ fontSize: 11, color: t.textMuted, marginBottom: 6 }}>Best match — actual draw on {pred.best.date}</div>
                      <div style={{ display: "flex", gap: 4, flexWrap: "wrap", alignItems: "center" }}>
                        {pred.best.resultNums.map((n) => <Ball key={n} n={n} size={24} highlight={pred.best.hitSet.has(n)} />)}
                        <span style={{ fontSize: 11, color: t.textMuted, marginLeft: 6 }}>Gold = matched numbers</span>
                      </div>
                      {pred.matches.length > 1 && (
                        <div style={{ fontSize: 11, color: t.textMuted, marginTop: 6 }}>
                          +{pred.matches.length - 1} other result{pred.matches.length > 2 ? "s" : ""} with partial matches
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
