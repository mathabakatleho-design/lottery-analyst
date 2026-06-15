import { useState, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell, LineChart, Line, CartesianGrid,
} from "recharts";

// ─── Lottery formats ──────────────────────────────────────────
const FORMATS = {
  "6/49": { label: "6/49 (Standard)",                max: 49, pick: 6 },
  "5/39": { label: "5/39",                            max: 39, pick: 5 },
  "6/45": { label: "6/45",                            max: 45, pick: 6 },
  "5/50": { label: "EuroMillions (5/50, main only)",  max: 50, pick: 5 },
  "5/69": { label: "Powerball (5/69, main only)",     max: 69, pick: 5 },
  "5/70": { label: "Mega Millions (5/70, main only)", max: 70, pick: 5 },
};

// ─── Theme ────────────────────────────────────────────────────
function getTheme(isDark) {
  return isDark ? {
    bg: "#0b0d1a", surface: "#0f1226",
    card: "rgba(255,255,255,0.028)", cardBorder: "rgba(255,255,255,0.08)",
    text: "#f0f4ff", textMuted: "#6b7694", textDim: "#8a9bb8",
    accent: "#e8b84b", accentBg: "rgba(232,184,75,0.13)", accentBorder: "rgba(232,184,75,0.4)",
    inputBg: "rgba(255,255,255,0.07)", inputBorder: "rgba(255,255,255,0.13)",
    gridStroke: "rgba(255,255,255,0.05)", tooltipBg: "#161b30",
    cursorFill: "rgba(255,255,255,0.04)",
    cellEmpty: "rgba(255,255,255,0.03)", cellDiag: "rgba(255,255,255,0.06)",
    fadedBall: "rgba(255,255,255,0.05)", fadedBorder: "rgba(255,255,255,0.1)",
    trackBg: "rgba(255,255,255,0.06)", rowBorder: "rgba(255,255,255,0.05)",
    selRow: "rgba(232,184,75,0.08)", selRowBorder: "rgba(232,184,75,0.25)",
    heatFn: (i) => `rgba(232,184,75,${(0.08 + i * 0.87).toFixed(2)})`,
  } : {
    bg: "#eef0f8", surface: "#ffffff",
    card: "#ffffff", cardBorder: "rgba(0,0,0,0.09)",
    text: "#1a1d2e", textMuted: "#64748b", textDim: "#475569",
    accent: "#a07200", accentBg: "rgba(160,114,0,0.1)", accentBorder: "rgba(160,114,0,0.4)",
    inputBg: "#ffffff", inputBorder: "rgba(0,0,0,0.15)",
    gridStroke: "rgba(0,0,0,0.06)", tooltipBg: "#ffffff",
    cursorFill: "rgba(0,0,0,0.04)",
    cellEmpty: "rgba(0,0,0,0.04)", cellDiag: "rgba(0,0,0,0.08)",
    fadedBall: "rgba(0,0,0,0.06)", fadedBorder: "rgba(0,0,0,0.12)",
    trackBg: "rgba(0,0,0,0.07)", rowBorder: "rgba(0,0,0,0.06)",
    selRow: "rgba(160,114,0,0.07)", selRowBorder: "rgba(160,114,0,0.25)",
    heatFn: (i) => `rgba(160,114,0,${(0.1 + i * 0.8).toFixed(2)})`,
  };
}

// ─── Helpers ──────────────────────────────────────────────────
function getBallColor(n) {
  if (n <= 9)  return "#e63946";
  if (n <= 19) return "#1d7fc4";
  if (n <= 29) return "#2d9e51";
  if (n <= 39) return "#d97b00";
  if (n <= 49) return "#8e44ad";
  if (n <= 59) return "#0891b2";
  return "#be185d";
}

// Extended range key — filtered per format in render
const ALL_RANGE_KEY = [
  ["#e63946","1–9"],["#1d7fc4","10–19"],["#2d9e51","20–29"],
  ["#d97b00","30–39"],["#8e44ad","40–49"],["#0891b2","50–59"],["#be185d","60–70"],
];

const DEFAULT_DRAWS = [
  [4,8,11,19,27,33],[2,7,15,19,25,30],[1,5,10,15,20,25],
  [3,12,18,22,31,45],[6,9,14,23,35,41],[7,13,17,28,36,44],
  [2,8,16,24,32,40],[5,11,20,26,38,47],[1,9,18,27,36,45],
  [4,10,19,28,37,46],[8,14,21,29,38,48],[3,9,17,26,35,43],
  [6,11,20,27,34,42],[5,12,18,25,33,41],[4,13,22,29,36,44],
];

const RECENT_WINDOW = 10;
const TREND_COLORS  = ["#e8b84b","#ef4444","#60a5fa","#4ade80","#c084fc"];

function parseDrawInput(raw, max, pick) {
  const nums = raw.split(/[,\s]+/).map(s => s.trim()).filter(Boolean).map(Number);
  const errs = [];
  if (nums.some(isNaN))                   errs.push("All values must be numbers.");
  if (nums.length !== pick)               errs.push(`Enter exactly ${pick} numbers.`);
  if (new Set(nums).size !== nums.length) errs.push("No duplicates allowed.");
  if (nums.some(n => n < 1 || n > max))  errs.push(`Numbers must be 1–${max}.`);
  return { nums: [...nums].sort((a, b) => a - b), errs };
}

function parseCSV(text, max) {
  const lines = text.trim().split(/\r?\n/).filter(l => l.trim());
  const draws = [], errs = [];
  lines.forEach((line, i) => {
    const parts = line.split(/[,\s\t]+/).map(p => p.trim()).filter(Boolean);
    const skip  = /^\d{4}-\d{2}-\d{2}$/.test(parts[0]) ? 1 : 0;
    const nums  = parts.slice(skip).map(Number).filter(n => !isNaN(n) && n >= 1 && n <= max);
    const u     = [...new Set(nums)];
    if (u.length >= 2) draws.push(u.sort((a, b) => a - b));
    else errs.push(`Line ${i + 1}: invalid.`);
  });
  return { draws, errs };
}

// ─── Ball ─────────────────────────────────────────────────────
function Ball({ n, size = 36, faded = false, badge = null, t, onClick, highlight = false }) {
  const bg    = faded ? (t?.fadedBall   ?? "rgba(255,255,255,0.05)") : getBallColor(n);
  const color = faded ? (t?.textMuted   ?? "#6b7694")                : "#fff";
  const bdr   = faded ? `1px solid ${t?.fadedBorder ?? "rgba(255,255,255,0.1)"}` : "none";
  return (
    <div
      onClick={onClick}
      onMouseEnter={e => { if (onClick) e.currentTarget.style.transform = "scale(1.12)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
      style={{
        position: "relative", width: size, height: size, borderRadius: "50%",
        background: highlight ? (t?.accent ?? "#e8b84b") : bg,
        color: highlight ? "#000" : color,
        border: highlight ? "none" : bdr,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: Math.round(size * 0.38), fontWeight: 700, fontFamily: "monospace",
        flexShrink: 0, userSelect: "none",
        cursor: onClick ? "pointer" : "default",
        outline: highlight ? `2px solid ${t?.accent ?? "#e8b84b"}` : "none",
        outlineOffset: 2, transition: "transform 0.1s",
      }}
    >
      {n}
      {badge != null && (
        <span style={{
          position: "absolute", top: -5, right: -5, zIndex: 1,
          background: "#e8b84b", color: "#0c0e1a", borderRadius: 99,
          fontSize: 10, padding: "1px 4px", fontWeight: 800, lineHeight: "15px",
        }}>{badge}</span>
      )}
    </div>
  );
}

// ─── SectionCard ──────────────────────────────────────────────
function SectionCard({ title, accentRgb, children, t, style: extra = {} }) {
  return (
    <div style={{
      background: accentRgb ? `rgba(${accentRgb},0.05)` : t.card,
      border: `1px solid ${accentRgb ? `rgba(${accentRgb},0.22)` : t.cardBorder}`,
      borderRadius: 14, padding: "18px 20px", ...extra,
    }}>
      {title && <h2 style={{ margin: "0 0 14px", fontSize: 15, fontWeight: 600, color: t.textDim }}>{title}</h2>}
      {children}
    </div>
  );
}

// ─── NumberPickerGrid ─────────────────────────────────────────
function NumberPickerGrid({ max, pick, selected, onToggle, onClear, t }) {
  const cols   = max <= 50 ? 7 : 10;
  const ballSz = cols <= 7 ? 34 : 28;
  const isComplete = selected.length === pick;
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${ballSz}px)`, gap: 5, overflowX: "auto" }}>
        {Array.from({ length: max }, (_, i) => i + 1).map(n => {
          const isSel      = selected.includes(n);
          const isDisabled = !isSel && selected.length >= pick;
          return (
            <div key={n} onClick={() => !isDisabled && onToggle(n)} style={{
              cursor: isDisabled ? "default" : "pointer",
              opacity: isDisabled ? 0.22 : 1,
              transform: isSel ? "scale(1.13)" : "scale(1)",
              transition: "transform 0.1s, opacity 0.1s",
            }}>
              <Ball n={n} size={ballSz} faded={!isSel} t={t} />
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <span style={{ fontSize: 13, color: t.textMuted }}>{selected.length} / {pick} selected</span>
        {isComplete && <span style={{ fontSize: 12, color: "#4ade80", fontWeight: 600 }}>Ready — click Add Draw below</span>}
        {selected.length > 0 && (
          <button onClick={onClear} style={{
            marginLeft: "auto", background: "none", border: `1px solid ${t.cardBorder}`,
            borderRadius: 6, color: t.textMuted, fontSize: 12, padding: "3px 10px", cursor: "pointer",
          }}>Clear selection</button>
        )}
      </div>
    </div>
  );
}

// ─── PairHeatmap ──────────────────────────────────────────────
function PairHeatmap({ nums, pairMap, t }) {
  const CELL = 22, LABEL = 28;
  const maxCount = Math.max(...Object.values(pairMap).filter(v => v > 0), 1);
  return (
    <div style={{ overflowX: "auto", paddingBottom: 4 }}>
      <div style={{ display: "inline-flex", flexDirection: "column", gap: 1 }}>
        <div style={{ display: "flex", gap: 1, marginLeft: LABEL + 2 }}>
          {nums.map(n => <div key={n} style={{ width: CELL, textAlign: "center", fontSize: 9, color: t.textMuted }}>{n}</div>)}
        </div>
        {nums.map(rn => (
          <div key={rn} style={{ display: "flex", gap: 1, alignItems: "center" }}>
            <div style={{ width: LABEL, fontSize: 9, color: t.textMuted, textAlign: "right", paddingRight: 5, flexShrink: 0 }}>{rn}</div>
            {nums.map(cn => {
              if (rn === cn) return <div key={cn} style={{ width: CELL, height: CELL, borderRadius: 3, background: t.cellDiag }} />;
              const key   = rn < cn ? `${rn}|${cn}` : `${cn}|${rn}`;
              const count = pairMap[key] || 0;
              return (
                <div key={cn} title={`#${rn} + #${cn}: ${count}×`} style={{
                  width: CELL, height: CELL, borderRadius: 3,
                  background: count === 0 ? t.cellEmpty : t.heatFn(count / maxCount),
                  cursor: count > 0 ? "help" : "default",
                }} />
              );
            })}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ fontSize: 11, color: t.textMuted }}>Never</span>
        {[0, 0.2, 0.4, 0.6, 0.8, 1].map(v => (
          <div key={v} style={{ width: 16, height: 10, borderRadius: 2, background: v === 0 ? t.cellEmpty : t.heatFn(v) }} />
        ))}
        <span style={{ fontSize: 11, color: t.textMuted }}>Always</span>
      </div>
    </div>
  );
}

// ─── NumberDetailPanel ────────────────────────────────────────
function NumberDetailPanel({ n, draws, frequency, streaks, t, onClose }) {
  const appearances = draws
    .map((d, i) => ({ draw: d, idx: i }))
    .filter(({ draw }) => draw.includes(n))
    .reverse();
  const count    = frequency[n] ?? 0;
  const pct      = draws.length > 0 ? ((count / draws.length) * 100).toFixed(1) : "0.0";
  const streak   = streaks[n];
  const sinceStr = streak === Infinity ? "Never drawn" : streak === 0 ? "Drawn last" : `${streak} draw${streak !== 1 ? "s" : ""} ago`;

  return (
    <div style={{ background: t.surface, border: `1px solid ${t.accentBorder}`, borderRadius: 14, padding: "18px 20px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
        <Ball n={n} size={52} t={t} />
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, color: t.text }}>Number {n}</div>
          <div style={{ fontSize: 13, color: t.textMuted, marginTop: 3 }}>
            {count} appearance{count !== 1 ? "s" : ""} · {pct}% of draws · {sinceStr}
          </div>
        </div>
        <button onClick={onClose} style={{
          marginLeft: "auto", background: "none", border: `1px solid ${t.cardBorder}`,
          borderRadius: 7, color: t.textMuted, fontSize: 18, padding: "2px 10px",
          cursor: "pointer", lineHeight: 1,
        }}>×</button>
      </div>
      {appearances.length === 0
        ? <p style={{ color: t.textMuted, fontSize: 13, margin: 0 }}>This number has never been drawn.</p>
        : <>
            <div style={{ fontSize: 13, fontWeight: 600, color: t.textDim, marginBottom: 8 }}>
              Draws containing #{n} — most recent first
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 5, maxHeight: 220, overflowY: "auto" }}>
              {appearances.map(({ draw, idx }) => (
                <div key={idx} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0", borderBottom: `1px solid ${t.rowBorder}` }}>
                  <span style={{ fontSize: 12, color: t.textMuted, minWidth: 62, flexShrink: 0 }}>Draw {idx + 1}</span>
                  <div style={{ display: "flex", gap: 4 }}>
                    {draw.map(num => <Ball key={num} n={num} size={26} t={t} highlight={num === n} />)}
                  </div>
                </div>
              ))}
            </div>
          </>
      }
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────
export default function LotteryDashboard() {
  const [isDark, setIsDark]           = useState(true);
  const [formatKey, setFormatKey]     = useState("6/49");
  const [draws, setDraws]             = useState(DEFAULT_DRAWS);

  // Draw selection for subset analysis
  const [selectedDrawIdxs, setSelectedDrawIdxs] = useState(new Set());
  const [analyzeSelected, setAnalyzeSelected]   = useState(false);

  // Input
  const [pickedNums, setPickedNums]   = useState([]);
  const [inputMode, setInputMode]     = useState("picker");
  const [newDraw, setNewDraw]         = useState("");
  const [drawError, setDrawError]     = useState("");
  const [showCSV, setShowCSV]         = useState(false);
  const [csvText, setCsvText]         = useState("");
  const [csvError, setCsvError]       = useState("");

  // Suggestions
  const [strategy, setStrategy]       = useState("most-frequent");
  const [suggestions, setSuggestions] = useState([]);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [clipCopied, setClipCopied]   = useState(false);

  // Inspector
  const [selectedNum, setSelectedNum] = useState(null);
  const [activeTab, setActiveTab]     = useState("frequency");

  const t      = useMemo(() => getTheme(isDark), [isDark]);
  const format = FORMATS[formatKey];

  // ── The subset of draws used for all analysis ─────────────
  const analysisDraws = useMemo(() => {
    if (analyzeSelected && selectedDrawIdxs.size > 0)
      return draws.filter((_, i) => selectedDrawIdxs.has(i));
    return draws;
  }, [draws, analyzeSelected, selectedDrawIdxs]);

  // ── Analysis (all keyed to analysisDraws) ─────────────────
  const frequency = useMemo(() => {
    const f = {};
    for (let i = 1; i <= format.max; i++) f[i] = 0;
    analysisDraws.forEach(d => d.forEach(n => { if (n <= format.max) f[n]++; }));
    return f;
  }, [analysisDraws, format]);

  const freqChartData = useMemo(
    () => Array.from({ length: format.max }, (_, i) => ({ number: i + 1, count: frequency[i + 1] })),
    [frequency, format]
  );
  const freqSorted = useMemo(() => [...freqChartData].sort((a, b) => b.count - a.count), [freqChartData]);

  // Streaks are always from the full draw list — we want real-world recency
  const streaks = useMemo(() => {
    const s = {};
    for (let i = 1; i <= format.max; i++) s[i] = Infinity;
    draws.forEach((d, drawIdx) => {
      const ago = draws.length - 1 - drawIdx;
      d.forEach(n => { if (s[n] === Infinity || ago < s[n]) s[n] = ago; });
    });
    return s;
  }, [draws, format]);

  const { hotNumbers, coldNumbers, recentFreqMap } = useMemo(() => {
    const rf = {};
    analysisDraws.slice(-RECENT_WINDOW).forEach(d => d.forEach(n => { rf[n] = (rf[n] || 0) + 1; }));
    const hot  = Object.entries(rf)
      .map(([n, c]) => ({ number: +n, count: c }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
    const cold = Array.from({ length: format.max }, (_, i) => i + 1)
      .filter(n => !rf[n])
      .map(n => ({ number: n, total: frequency[n], streak: streaks[n] }))
      .sort((a, b) => b.streak - a.streak)   // longest-absent first
      .slice(0, 12);
    return { hotNumbers: hot, coldNumbers: cold, recentFreqMap: rf };
  }, [analysisDraws, frequency, format, streaks]);

  const { topPairs, pairMap } = useMemo(() => {
    const pc = {};
    analysisDraws.forEach(d => {
      for (let i = 0; i < d.length; i++)
        for (let j = i + 1; j < d.length; j++) {
          const k = `${d[i]}|${d[j]}`;
          pc[k] = (pc[k] || 0) + 1;
        }
    });
    const sorted = Object.entries(pc)
      .map(([k, c]) => { const [a, b] = k.split("|").map(Number); return { a, b, count: c }; })
      .sort((a, b) => b.count - a.count);
    return { topPairs: sorted.slice(0, 15), pairMap: pc };
  }, [analysisDraws]);

  const heatmapNums = useMemo(
    () => freqSorted.filter(x => x.count > 0).slice(0, 18).map(x => x.number).sort((a, b) => a - b),
    [freqSorted]
  );
  const top5Nums = useMemo(() => freqSorted.slice(0, 5).map(x => x.number), [freqSorted]);

  const trendData = useMemo(() => {
    const sz = Math.max(4, Math.ceil(analysisDraws.length / 8));
    const result = [];
    for (let i = 0; i < analysisDraws.length; i += sz) {
      const chunk = analysisDraws.slice(i, i + sz);
      const cf = {};
      chunk.forEach(d => d.forEach(n => { cf[n] = (cf[n] || 0) + 1; }));
      const row = { label: `${i + 1}–${Math.min(i + sz, analysisDraws.length)}` };
      top5Nums.forEach(n => { row[`n${n}`] = cf[n] || 0; });
      result.push(row);
    }
    return result;
  }, [analysisDraws, top5Nums]);

  const drawStats = useMemo(() => {
    if (!analysisDraws.length) return null;
    const sums = analysisDraws.map(d => d.reduce((a, b) => a + b, 0));
    const avg  = Math.round(sums.reduce((a, b) => a + b, 0) / sums.length);
    const minS = Math.min(...sums), maxS = Math.max(...sums);
    const NUM_B = 8, bSize = Math.max(1, Math.ceil((maxS - minS + 1) / NUM_B));
    const sumBuckets = Array.from({ length: NUM_B }, (_, i) => {
      const lo = minS + i * bSize, hi = lo + bSize - 1;
      return { label: `${lo}`, count: sums.filter(s => s >= lo && s <= hi).length };
    }).filter(b => b.count > 0);
    const oddDist = {};
    for (let i = 0; i <= format.pick; i++) oddDist[i] = 0;
    analysisDraws.forEach(d => { oddDist[d.filter(n => n % 2 !== 0).length]++; });
    const oddData = Object.entries(oddDist).map(([o, c]) => ({ label: `${o}O/${format.pick - +o}E`, count: c }));
    const consecMap = {};
    analysisDraws.forEach(d => {
      for (let i = 0; i < d.length - 1; i++) {
        if (d[i + 1] - d[i] === 1) { const k = `${d[i]}-${d[i+1]}`; consecMap[k] = (consecMap[k] || 0) + 1; }
      }
    });
    const topConsec    = Object.entries(consecMap)
      .map(([k, c]) => { const [a, b] = k.split("-").map(Number); return { a, b, count: c }; })
      .sort((a, b) => b.count - a.count).slice(0, 8);
    const withConsec = analysisDraws.filter(d => d.some((n, i) => i > 0 && n - d[i - 1] === 1)).length;
    return { avg, minS, maxS, sumBuckets, oddData, topConsec, withConsec };
  }, [analysisDraws, format]);

  // ── Handlers ──────────────────────────────────────────────
  const handleNumClick = (n) => setSelectedNum(prev => prev === n ? null : n);

  const togglePickedNum = (n) =>
    setPickedNums(prev => prev.includes(n) ? prev.filter(x => x !== n) : [...prev, n]);

  const addPickerDraw = () => {
    if (pickedNums.length !== format.pick) { setDrawError(`Select exactly ${format.pick} numbers.`); return; }
    setDraws(prev => [...prev, [...pickedNums].sort((a, b) => a - b)]);
    setPickedNums([]); setDrawError("");
  };

  const addTextDraw = () => {
    const { nums, errs } = parseDrawInput(newDraw, format.max, format.pick);
    if (errs.length) { setDrawError(errs.join(" ")); return; }
    setDraws(prev => [...prev, nums]);
    setNewDraw(""); setDrawError("");
  };

  // Removes a single draw and keeps selectedDrawIdxs indices consistent
  const removeDraw = (i) => {
    setDraws(prev => prev.filter((_, idx) => idx !== i));
    setSelectedDrawIdxs(prev => {
      const next = new Set();
      for (const idx of prev) {
        if      (idx < i) next.add(idx);
        else if (idx > i) next.add(idx - 1); // shift down after deletion
        // idx === i is dropped
      }
      return next;
    });
  };

  // Checkbox toggle in history list
  const toggleDrawSelection = (i) => {
    setSelectedDrawIdxs(prev => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  const selectAllDraws = () => setSelectedDrawIdxs(new Set(draws.map((_, i) => i)));
  const clearSelection = () => { setSelectedDrawIdxs(new Set()); setAnalyzeSelected(false); };

  // Activate subset analysis and jump to frequency tab
  const activateSubset = () => {
    if (selectedDrawIdxs.size === 0) return;
    setAnalyzeSelected(true);
    setSuggestions([]);
    setActiveTab("frequency");
  };

  // Exit subset mode — clears both analysis flag and selection
  const exitSubsetMode = () => {
    setAnalyzeSelected(false);
    setSelectedDrawIdxs(new Set());
    setSuggestions([]);
  };

  const applyCSV = () => {
    const { draws: parsed, errs } = parseCSV(csvText, format.max);
    if (!parsed.length) { setCsvError("No valid draws found. " + errs.join(" ")); return; }
    setDraws(parsed); setCsvText(""); setCsvError(""); setShowCSV(false); clearSelection();
  };

  const handleFormatChange = (key) => {
    const fmt = FORMATS[key];
    setFormatKey(key);
    setDraws(prev => prev.filter(d => d.length === fmt.pick && d.every(n => n <= fmt.max)));
    setPickedNums([]); setSuggestions([]); clearSelection();
  };

  const generateSuggestion = (seed = shuffleSeed) => {
    let result = [];
    if (strategy === "most-frequent") {
      result = freqSorted.slice(0, format.pick).map(x => x.number);
    } else if (strategy === "least-frequent") {
      result = [...freqSorted].reverse().slice(0, format.pick).map(x => x.number);
    } else {
      const pool = new Set([
        ...hotNumbers.slice(0, Math.ceil(format.pick / 2)).map(x => x.number),
        ...coldNumbers.slice(0, Math.floor(format.pick / 2)).map(x => x.number),
      ]);
      const remaining = freqSorted.filter(x => !pool.has(x.number));
      const offset    = seed % Math.max(1, remaining.length);
      [...remaining.slice(offset), ...remaining.slice(0, offset)].forEach(x => {
        if (pool.size < format.pick) pool.add(x.number);
      });
      result = [...pool];
    }
    setSuggestions(result.sort((a, b) => a - b));
  };

  const rerollSuggestion = () => {
    const s = shuffleSeed + 1; setShuffleSeed(s); generateSuggestion(s);
  };

  const copyToClipboard = () => {
    if (!suggestions.length) return;
    const text = suggestions.join(", ");
    navigator.clipboard.writeText(text).catch(() => {
      const el = document.createElement("textarea");
      el.value = text; document.body.appendChild(el); el.select();
      document.execCommand("copy"); document.body.removeChild(el);
    });
    setClipCopied(true); setTimeout(() => setClipCopied(false), 2000);
  };

  const exportCSV = () => {
    const header = `draw,${Array.from({ length: format.pick }, (_, i) => `n${i+1}`).join(",")}`;
    const rows   = draws.map((d, i) => `${i+1},${d.join(",")}`).join("\n");
    const blob   = new Blob([header + "\n" + rows], { type: "text/csv" });
    const url    = URL.createObjectURL(blob);
    const a      = document.createElement("a");
    a.href = url; a.download = "lottery-draws.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  // ── Inline chart tooltip ──────────────────────────────────
  const ChartTip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: t.tooltipBg, border: `1px solid ${t.cardBorder}`, borderRadius: 8, padding: "8px 12px", fontSize: 13, boxShadow: "0 4px 16px rgba(0,0,0,0.25)" }}>
        <div style={{ color: t.accent, fontWeight: 600, marginBottom: 4 }}>{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ color: t.textMuted }}>
            {p.name}: <span style={{ color: t.text, fontWeight: 600 }}>{p.value}</span>
          </div>
        ))}
      </div>
    );
  };

  // ── Style helpers ─────────────────────────────────────────
  const tabStyle   = (id) => ({ padding: "7px 16px", borderRadius: 7, cursor: "pointer", fontSize: 14, whiteSpace: "nowrap", fontWeight: activeTab === id ? 600 : 400, background: activeTab === id ? t.accentBg : "transparent", color: activeTab === id ? t.accent : t.textMuted, border: `1px solid ${activeTab === id ? t.accentBorder : "transparent"}` });
  const modeBtn    = (id) => ({ padding: "7px 13px", borderRadius: 7, cursor: "pointer", fontSize: 13, background: inputMode === id ? t.accentBg : t.card, color: inputMode === id ? t.accent : t.textMuted, border: `1px solid ${inputMode === id ? t.accentBorder : t.cardBorder}` });
  const stratBtn   = (id) => ({ flex: "1 1 140px", padding: "10px 12px", borderRadius: 9, cursor: "pointer", textAlign: "left", background: strategy === id ? t.accentBg : t.card, color: strategy === id ? t.accent : t.textDim, border: `1px solid ${strategy === id ? t.accentBorder : t.cardBorder}` });
  const inputStyle = { background: t.inputBg, border: `1px solid ${t.inputBorder}`, borderRadius: 8, color: t.text, outline: "none", fontSize: 13, padding: "9px 13px" };
  const btnGold    = { padding: "9px 16px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600, background: t.accentBg, border: `1px solid ${t.accentBorder}`, color: t.accent };
  const btnGhost   = { padding: "8px 13px", borderRadius: 8, cursor: "pointer", fontSize: 13, background: t.card, border: `1px solid ${t.cardBorder}`, color: t.textDim };
  const twoCol     = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 };
  const metricCard = (label, val, sub) => (
    <div key={label} style={{ background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)", border: `1px solid ${t.cardBorder}`, borderRadius: 10, padding: "13px 15px" }}>
      <div style={{ fontSize: 11, color: t.textMuted, letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: t.text, lineHeight: 1 }}>{val}</div>
      {sub && <div style={{ fontSize: 12, color: t.textMuted, marginTop: 4 }}>{sub}</div>}
    </div>
  );

  const rangeKey = ALL_RANGE_KEY.filter(([, l]) => parseInt(l.split("–")[0]) < format.max);
  const TABS = [["frequency","Frequency"],["hotcold","Hot & Cold"],["pairs","Pairs"],["trends","Trends"],["stats","Stats"],["history","History"]];

  // ── Render ────────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", background: t.bg, color: t.text, fontFamily: "system-ui, -apple-system, sans-serif", paddingBottom: 64 }}>

      {/* ── Header ── */}
      <div style={{ background: t.surface, borderBottom: `1px solid ${t.cardBorder}`, padding: "16px 22px" }}>
        <div style={{ maxWidth: 980, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 21, fontWeight: 700, letterSpacing: "-0.02em", color: t.text }}>
              <span style={{ color: t.accent }}>Lottery</span> Dashboard
            </h1>
            <p style={{ margin: "3px 0 0", fontSize: 13, color: t.textMuted }}>
              {draws.length} draws · {format.label}
              {analyzeSelected && (
                <span style={{ color: t.accent, marginLeft: 8, fontWeight: 600 }}>
                  · Subset: {analysisDraws.length} of {draws.length} draws
                </span>
              )}
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <select value={formatKey} onChange={e => handleFormatChange(e.target.value)}
              style={{ ...inputStyle, padding: "7px 10px", cursor: "pointer" }}>
              {Object.entries(FORMATS).map(([k, f]) => <option key={k} value={k}>{f.label}</option>)}
            </select>
            <button onClick={() => setIsDark(v => !v)} style={btnGhost}>{isDark ? "Light" : "Dark"}</button>
            <button onClick={() => { setDraws(DEFAULT_DRAWS); setSuggestions([]); setPickedNums([]); clearSelection(); }}
              style={{ ...btnGhost, color: t.textMuted }}>Reset</button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 980, margin: "0 auto", padding: "20px 16px 0", display: "flex", flexDirection: "column", gap: 16 }}>

        {/* ── Subset analysis banner ── */}
        {analyzeSelected && (
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", padding: "12px 16px", borderRadius: 10, background: t.accentBg, border: `1px solid ${t.accentBorder}` }}>
            <div>
              <div style={{ fontSize: 13, color: t.accent, fontWeight: 700, marginBottom: 2 }}>Subset Analysis Mode</div>
              <div style={{ fontSize: 13, color: t.textMuted }}>
                All charts and statistics reflect the{" "}
                <strong style={{ color: t.text }}>{analysisDraws.length} selected draw{analysisDraws.length !== 1 ? "s" : ""}</strong>{" "}
                out of {draws.length} total. Go to History to change the selection.
              </div>
            </div>
            <button onClick={exitSubsetMode} style={{ ...btnGold, marginLeft: "auto", padding: "7px 14px", fontSize: 12, whiteSpace: "nowrap" }}>
              Exit subset mode
            </button>
          </div>
        )}

        {/* ── Add Draw ── */}
        <SectionCard title="Add New Draw" t={t}>
          <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
            <button style={modeBtn("picker")} onClick={() => { setInputMode("picker"); setDrawError(""); }}>Ball Picker</button>
            <button style={modeBtn("text")}   onClick={() => { setInputMode("text");   setDrawError(""); }}>Type Numbers</button>
            <button style={{ ...btnGhost, marginLeft: "auto" }} onClick={() => { setShowCSV(v => !v); setDrawError(""); }}>
              {showCSV ? "Hide CSV" : "Paste CSV"}
            </button>
          </div>

          {inputMode === "picker" ? (
            <>
              <NumberPickerGrid max={format.max} pick={format.pick} selected={pickedNums}
                onToggle={togglePickedNum} onClear={() => setPickedNums([])} t={t} />
              <div style={{ marginTop: 12 }}>
                <button onClick={addPickerDraw} disabled={pickedNums.length !== format.pick}
                  style={{ ...btnGold, opacity: pickedNums.length !== format.pick ? 0.45 : 1, cursor: pickedNums.length !== format.pick ? "not-allowed" : "pointer" }}>
                  Add Draw ({pickedNums.length}/{format.pick})
                </button>
              </div>
            </>
          ) : (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input value={newDraw} onChange={e => { setNewDraw(e.target.value); setDrawError(""); }}
                onKeyDown={e => e.key === "Enter" && addTextDraw()}
                placeholder={`${format.pick} numbers, 1–${format.max}, separated by commas or spaces`}
                style={{ ...inputStyle, flex: "1 1 260px" }} />
              <button onClick={addTextDraw} style={btnGold}>Add Draw</button>
            </div>
          )}

          {drawError && (
            <div style={{ marginTop: 8, fontSize: 12, color: "#f87171", padding: "6px 10px", background: "rgba(248,113,113,0.08)", borderRadius: 6 }}>
              {drawError}
            </div>
          )}

          {showCSV && (
            <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
              <textarea value={csvText} onChange={e => { setCsvText(e.target.value); setCsvError(""); }}
                placeholder={"One draw per line:\n4,8,11,19,27,33\n2024-01-15, 2,7,15,19,25,30"}
                style={{ ...inputStyle, width: "100%", minHeight: 80, resize: "vertical", boxSizing: "border-box" }} />
              {csvError && (
                <div style={{ fontSize: 12, color: "#f87171", padding: "6px 10px", background: "rgba(248,113,113,0.08)", borderRadius: 6 }}>{csvError}</div>
              )}
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={applyCSV} style={btnGold}>Apply CSV</button>
                <button onClick={() => { setShowCSV(false); setCsvText(""); setCsvError(""); }} style={btnGhost}>Cancel</button>
              </div>
            </div>
          )}
        </SectionCard>

        {/* ── Suggestions ── */}
        <SectionCard title="Number Suggestions" t={t}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
            {[
              ["most-frequent",  "Most Frequent",           "Top historically drawn"],
              ["least-frequent", "Least Frequent (Overdue)", "Numbers due for a return"],
              ["balanced",       "Balanced Mix",             "Hot + cold blend"],
            ].map(([id, label, desc]) => (
              <button key={id} onClick={() => { setStrategy(id); setSuggestions([]); setShuffleSeed(0); }} style={stratBtn(id)}>
                <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>{label}</div>
                <div style={{ fontSize: 11, color: strategy === id ? `${t.accent}99` : t.textMuted }}>{desc}</div>
              </button>
            ))}
          </div>

          {/* Single action row — no duplicate buttons */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 12 }}>
            <button onClick={() => generateSuggestion()} style={{ ...btnGold, whiteSpace: "nowrap" }}>Generate</button>
            {strategy === "balanced" && suggestions.length > 0 && (
              <button onClick={rerollSuggestion} style={btnGhost} title="Rotate to a different balanced mix">Re-roll</button>
            )}
            {suggestions.length > 0 && (
              <button onClick={copyToClipboard} style={{ ...btnGhost, color: clipCopied ? "#4ade80" : t.textDim }}>
                {clipCopied ? "Copied!" : "Copy"}
              </button>
            )}
            {analyzeSelected && (
              <span style={{ fontSize: 12, color: t.accent, marginLeft: 4, fontStyle: "italic" }}>
                Based on {analysisDraws.length} selected draws
              </span>
            )}
          </div>

          {suggestions.length > 0 ? (
            <>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", padding: "16px 0" }}>
                {suggestions.map(n => {
                  const isHot  = hotNumbers.some(h => h.number === n);
                  const isCold = coldNumbers.some(c => c.number === n);
                  const [tag, tagColor] = isHot ? ["Hot","#ef4444"] : isCold ? ["Cold","#60a5fa"] : ["Neutral", t.textMuted];
                  return (
                    <div key={n} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
                      <Ball n={n} size={52} t={t} onClick={() => handleNumClick(n)} highlight={selectedNum === n} />
                      <span style={{ fontSize: 10, color: t.textMuted }}>{frequency[n]}×</span>
                      <span style={{ fontSize: 10, color: tagColor, fontWeight: 600 }}>{tag}</span>
                    </div>
                  );
                })}
              </div>
              <div style={{ padding: "10px 13px", borderRadius: 8, background: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.04)", border: `1px solid ${t.cardBorder}` }}>
                <span style={{ fontSize: 12, color: t.textMuted, lineHeight: 1.6 }}>
                  <strong style={{ color: t.textDim }}>Disclaimer: </strong>
                  Statistical observations only. Lottery draws are independent random events — past results have no influence over future ones. This cannot improve your odds. Play responsibly.
                </span>
              </div>
            </>
          ) : (
            <p style={{ margin: 0, fontSize: 13, color: t.textMuted }}>Select a strategy and click Generate.</p>
          )}
        </SectionCard>

        {/* ── Tab nav ── */}
        <div style={{ display: "flex", gap: 5, overflowX: "auto", paddingBottom: 2, scrollbarWidth: "none" }}>
          {TABS.map(([id, l]) => (
            <button key={id} onClick={() => { setActiveTab(id); setSelectedNum(null); }} style={tabStyle(id)}>{l}</button>
          ))}
        </div>

        {/* ── Number inspector (appears when any ball is clicked) ── */}
        {selectedNum !== null ? (
          <NumberDetailPanel
            n={selectedNum} draws={draws}
            frequency={frequency} streaks={streaks}
            t={t} onClose={() => setSelectedNum(null)}
          />
        ) : (
          <p style={{ margin: 0, fontSize: 12, color: t.textMuted, textAlign: "center" }}>
            Click any numbered ball to inspect its full draw history.
          </p>
        )}

        {/* ══ Frequency ══ */}
        {activeTab === "frequency" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <SectionCard title={`All numbers — frequency across ${analysisDraws.length} draw${analysisDraws.length !== 1 ? "s" : ""}`} t={t}>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={freqChartData} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.gridStroke} vertical={false} />
                  <XAxis dataKey="number" tick={{ fill: t.textMuted, fontSize: 10 }} interval={Math.floor(format.max / 10)} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: t.textMuted, fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTip />} cursor={{ fill: t.cursorFill }} />
                  <Bar dataKey="count" name="Times drawn" radius={[2, 2, 0, 0]}>
                    {freqChartData.map((e, i) => <Cell key={i} fill={getBallColor(e.number)} fillOpacity={0.82} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 10, justifyContent: "center" }}>
                {rangeKey.map(([c, l]) => (
                  <span key={l} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: t.textMuted }}>
                    <span style={{ width: 10, height: 10, borderRadius: 2, background: c, display: "inline-block" }} />{l}
                  </span>
                ))}
              </div>
            </SectionCard>
            <div style={twoCol}>
              <SectionCard title="Most drawn" accentRgb="239,68,68" t={t}>
                <p style={{ margin: "0 0 10px", fontSize: 12, color: t.textMuted }}>Click any ball to inspect its draw history.</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {freqSorted.slice(0, 10).map(({ number, count }) => (
                    <div key={number} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                      <Ball n={number} badge={count} t={t} onClick={() => handleNumClick(number)} highlight={selectedNum === number} />
                      <span style={{ fontSize: 10, color: t.textMuted }}>
                        {analysisDraws.length ? ((count / analysisDraws.length) * 100).toFixed(0) : 0}%
                      </span>
                    </div>
                  ))}
                </div>
              </SectionCard>
              <SectionCard title="Least drawn" accentRgb="96,165,250" t={t}>
                <p style={{ margin: "0 0 10px", fontSize: 12, color: t.textMuted }}>Click any ball to inspect its draw history.</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {[...freqSorted].reverse().slice(0, 10).map(({ number, count }) => (
                    <div key={number} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                      <Ball n={number} badge={count} faded={count === 0} t={t} onClick={() => handleNumClick(number)} highlight={selectedNum === number} />
                      <span style={{ fontSize: 10, color: t.textMuted }}>
                        {analysisDraws.length ? ((count / analysisDraws.length) * 100).toFixed(0) : 0}%
                      </span>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </div>
          </div>
        )}

        {/* ══ Hot & Cold ══ */}
        {activeTab === "hotcold" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={twoCol}>
              <SectionCard title={`Hot — last ${Math.min(RECENT_WINDOW, analysisDraws.length)} draws`} accentRgb="239,68,68" t={t}>
                {hotNumbers.length === 0
                  ? <p style={{ margin: 0, color: t.textMuted, fontSize: 13 }}>Not enough data.</p>
                  : <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {hotNumbers.map(({ number, count }) => (
                        <Ball key={number} n={number} badge={`${count}×`} t={t}
                          onClick={() => handleNumClick(number)} highlight={selectedNum === number} />
                      ))}
                    </div>}
              </SectionCard>
              <SectionCard title={`Cold — absent from last ${Math.min(RECENT_WINDOW, analysisDraws.length)} draws`} accentRgb="96,165,250" t={t}>
                {coldNumbers.length === 0
                  ? <p style={{ margin: 0, color: t.textMuted, fontSize: 13 }}>All numbers appeared recently.</p>
                  : <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {coldNumbers.map(({ number, total, streak }) => (
                        <div key={number} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                          <Ball n={number} faded badge={total} t={t}
                            onClick={() => handleNumClick(number)} highlight={selectedNum === number} />
                          <span style={{ fontSize: 10, color: t.textMuted }}>
                            {streak === Infinity ? "never" : streak === 0 ? "last" : `−${streak}`}
                          </span>
                        </div>
                      ))}
                    </div>}
              </SectionCard>
            </div>
            <SectionCard title={`Appearances in last ${Math.min(RECENT_WINDOW, analysisDraws.length)} draws`} t={t}>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart
                  data={Array.from({ length: format.max }, (_, i) => ({ number: i + 1, count: recentFreqMap[i + 1] || 0 }))}
                  margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.gridStroke} vertical={false} />
                  <XAxis dataKey="number" tick={{ fill: t.textMuted, fontSize: 10 }} interval={Math.floor(format.max / 10)} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: t.textMuted, fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTip />} cursor={{ fill: t.cursorFill }} />
                  <Bar dataKey="count" name="Recent appearances" radius={[2, 2, 0, 0]}>
                    {Array.from({ length: format.max }, (_, i) => i + 1).map((n, i) => (
                      <Cell key={i} fill={(recentFreqMap[n] || 0) === 0 ? "#60a5fa" : hotNumbers.some(h => h.number === n) ? "#ef4444" : "#e8b84b"} fillOpacity={0.75} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", gap: 14, marginTop: 8, flexWrap: "wrap" }}>
                {[["#ef4444","Hot"],["#e8b84b","Appeared"],["#60a5fa","Cold (absent)"]].map(([c, l]) => (
                  <span key={l} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: t.textMuted }}>
                    <span style={{ width: 10, height: 10, borderRadius: 2, background: c, display: "inline-block" }} />{l}
                  </span>
                ))}
              </div>
            </SectionCard>
          </div>
        )}

        {/* ══ Pairs ══ */}
        {activeTab === "pairs" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <SectionCard title={`Top co-occurring pairs across ${analysisDraws.length} draws`} t={t}>
              {topPairs.length === 0
                ? <p style={{ color: t.textMuted, fontSize: 13, margin: 0 }}>Add more draws to see pair analysis.</p>
                : <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                    {topPairs.map(({ a, b, count }, i) => (
                      <div key={`${a}-${b}`} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ fontSize: 12, color: t.textMuted, width: 22, textAlign: "right", flexShrink: 0 }}>#{i + 1}</span>
                        <Ball n={a} size={30} t={t} onClick={() => handleNumClick(a)} highlight={selectedNum === a} />
                        <Ball n={b} size={30} t={t} onClick={() => handleNumClick(b)} highlight={selectedNum === b} />
                        <div style={{ flex: 1, height: 6, background: t.trackBg, borderRadius: 4, overflow: "hidden" }}>
                          <div style={{ height: "100%", borderRadius: 4, background: i < 3 ? t.accent : `${t.accent}66`, width: `${Math.round((count / topPairs[0].count) * 100)}%` }} />
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 600, color: i < 3 ? t.accent : t.textDim, minWidth: 32, textAlign: "right" }}>{count}×</span>
                      </div>
                    ))}
                  </div>}
            </SectionCard>
            {heatmapNums.length >= 4 && (
              <SectionCard title={`Pair heatmap — top ${heatmapNums.length} most frequent numbers`} t={t}>
                <p style={{ margin: "0 0 14px", fontSize: 13, color: t.textMuted }}>
                  Color intensity shows how often each pair appeared together. Hover any cell for the count.
                </p>
                <PairHeatmap nums={heatmapNums} pairMap={pairMap} t={t} />
              </SectionCard>
            )}
          </div>
        )}

        {/* ══ Trends ══ */}
        {activeTab === "trends" && (
          <SectionCard title="Top 5 numbers — frequency over time" t={t}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
              {top5Nums.map((n, i) => (
                <span key={n} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: t.textDim }}>
                  <span style={{ width: 10, height: 10, borderRadius: 2, background: TREND_COLORS[i], display: "inline-block" }} />
                  #{n} ({frequency[n]}× total)
                </span>
              ))}
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={trendData} margin={{ top: 4, right: 16, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={t.gridStroke} />
                <XAxis dataKey="label" tick={{ fill: t.textMuted, fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: t.textMuted, fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip content={<ChartTip />} />
                {top5Nums.map((n, i) => (
                  <Line key={n} type="monotone" dataKey={`n${n}`} name={`#${n}`}
                    stroke={TREND_COLORS[i]} strokeWidth={2}
                    dot={{ r: 3, fill: TREND_COLORS[i], strokeWidth: 0 }} activeDot={{ r: 5 }} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </SectionCard>
        )}

        {/* ══ Stats ══ */}
        {activeTab === "stats" && (
          drawStats ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10 }}>
                {metricCard("Avg Draw Sum", drawStats.avg)}
                {metricCard("Min Sum", drawStats.minS)}
                {metricCard("Max Sum", drawStats.maxS)}
                {metricCard("With Consecutive", `${drawStats.withConsec}`, `of ${analysisDraws.length} draws`)}
              </div>
              <div style={twoCol}>
                <SectionCard title="Draw sum distribution" t={t}>
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={drawStats.sumBuckets} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={t.gridStroke} vertical={false} />
                      <XAxis dataKey="label" tick={{ fill: t.textMuted, fontSize: 10 }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fill: t.textMuted, fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                      <Tooltip content={<ChartTip />} cursor={{ fill: t.cursorFill }} />
                      <Bar dataKey="count" name="Draws" fill={t.accent} fillOpacity={0.78} radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                  <p style={{ margin: "8px 0 0", fontSize: 12, color: t.textMuted }}>
                    Average: {drawStats.avg} · Range: {drawStats.minS}–{drawStats.maxS}
                  </p>
                </SectionCard>
                <SectionCard title="Odd / Even split per draw" t={t}>
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={drawStats.oddData} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={t.gridStroke} vertical={false} />
                      <XAxis dataKey="label" tick={{ fill: t.textMuted, fontSize: 10 }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fill: t.textMuted, fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                      <Tooltip content={<ChartTip />} cursor={{ fill: t.cursorFill }} />
                      <Bar dataKey="count" name="Draws" fill="#60a5fa" fillOpacity={0.78} radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                  <p style={{ margin: "8px 0 0", fontSize: 12, color: t.textMuted }}>O = odd, E = even numbers per draw</p>
                </SectionCard>
              </div>
              {drawStats.topConsec.length > 0 && (
                <SectionCard title="Most common consecutive pairs" t={t}>
                  <p style={{ margin: "0 0 12px", fontSize: 13, color: t.textMuted }}>
                    Pairs that appeared in the same draw and are exactly 1 apart.
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {drawStats.topConsec.map(({ a, b, count }, i) => (
                      <div key={`${a}-${b}`} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ fontSize: 12, color: t.textMuted, width: 22, textAlign: "right", flexShrink: 0 }}>#{i + 1}</span>
                        <Ball n={a} size={28} t={t} onClick={() => handleNumClick(a)} highlight={selectedNum === a} />
                        <Ball n={b} size={28} t={t} onClick={() => handleNumClick(b)} highlight={selectedNum === b} />
                        <div style={{ flex: 1, height: 5, background: t.trackBg, borderRadius: 3, overflow: "hidden" }}>
                          <div style={{ height: "100%", borderRadius: 3, background: "#4ade80", width: `${Math.round((count / drawStats.topConsec[0].count) * 100)}%` }} />
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 600, color: t.textDim, minWidth: 32, textAlign: "right" }}>{count}×</span>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              )}
            </div>
          ) : <SectionCard t={t}><p style={{ margin: 0, color: t.textMuted }}>No draws loaded.</p></SectionCard>
        )}

        {/* ══ History ══ */}
        {activeTab === "history" && (
          <SectionCard title={`Draw History (${draws.length})`} t={t}>

            {/* Selection + export controls */}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 14, paddingBottom: 14, borderBottom: `1px solid ${t.rowBorder}` }}>
              <button onClick={selectAllDraws} style={btnGhost}>Select All</button>
              {selectedDrawIdxs.size > 0 && (
                <>
                  <button onClick={() => setSelectedDrawIdxs(new Set())} style={btnGhost}>
                    Deselect ({selectedDrawIdxs.size})
                  </button>
                  <button onClick={activateSubset} style={{ ...btnGold, whiteSpace: "nowrap" }}>
                    Analyze {selectedDrawIdxs.size} draw{selectedDrawIdxs.size !== 1 ? "s" : ""}
                  </button>
                </>
              )}
              {analyzeSelected && (
                <button onClick={exitSubsetMode} style={{ ...btnGhost, color: t.accent }}>Exit subset mode</button>
              )}
              <button onClick={exportCSV} style={{ ...btnGhost, marginLeft: "auto" }} title="Download all draws as CSV">
                Export CSV
              </button>
            </div>

            {draws.length === 0
              ? <p style={{ margin: 0, color: t.textMuted, fontSize: 13 }}>No draws yet. Add some above.</p>
              : <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {[...draws].reverse().map((draw, i) => {
                    const realIdx = draws.length - 1 - i;
                    const isSel   = selectedDrawIdxs.has(realIdx);
                    const isInSubset = analyzeSelected && isSel;
                    return (
                      <div key={realIdx} style={{
                        display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap",
                        padding: "7px 8px", borderRadius: 8,
                        background: isSel ? t.selRow : "transparent",
                        border: `1px solid ${isSel ? t.selRowBorder : "transparent"}`,
                        transition: "background 0.12s, border-color 0.12s",
                      }}>
                        {/* Checkbox */}
                        <input
                          type="checkbox" checked={isSel}
                          onChange={() => toggleDrawSelection(realIdx)}
                          style={{ cursor: "pointer", width: 15, height: 15, accentColor: t.accent, flexShrink: 0 }}
                        />
                        <span style={{ fontSize: 12, color: t.textMuted, minWidth: 54, flexShrink: 0 }}>
                          Draw {realIdx + 1}
                        </span>
                        {/* Balls */}
                        <div style={{ display: "flex", gap: 4, flex: 1, flexWrap: "wrap" }}>
                          {draw.map(n => (
                            <Ball key={n} n={n} size={28} t={t}
                              onClick={() => handleNumClick(n)} highlight={selectedNum === n} />
                          ))}
                        </div>
                        {/* In-subset badge */}
                        {isInSubset && (
                          <span style={{ fontSize: 10, color: t.accent, fontWeight: 600, whiteSpace: "nowrap" }}>
                            In analysis
                          </span>
                        )}
                        {/* Delete single draw */}
                        <button
                          onClick={() => removeDraw(realIdx)}
                          title="Delete this draw"
                          onMouseEnter={e => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.color = "#f87171"; }}
                          onMouseLeave={e => { e.currentTarget.style.opacity = "0.45"; e.currentTarget.style.color = t.textMuted; }}
                          style={{ background: "none", border: "none", color: t.textMuted, cursor: "pointer", fontSize: 18, padding: "0 4px", lineHeight: 1, opacity: 0.45, flexShrink: 0, transition: "opacity 0.1s, color 0.1s" }}
                        >×</button>
                      </div>
                    );
                  })}
                </div>
            }
          </SectionCard>
        )}

      </div>
    </div>
  );
}
