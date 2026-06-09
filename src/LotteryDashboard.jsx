import { useState, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell, LineChart,
  Line, CartesianGrid,
} from "recharts";

// ─── Constants ────────────────────────────────────────────────
const MAX_NUM = 49;
const DRAW_SIZE = 6;
const RECENT_WINDOW = 10;

const DEFAULT_DRAWS = [
  [4, 8, 11, 19, 27, 33],
  [2, 7, 15, 19, 25, 30],
  [1, 5, 10, 15, 20, 25],
  [3, 12, 18, 22, 31, 45],
  [6, 9, 14, 23, 35, 41],
  [7, 13, 17, 28, 36, 44],
  [2, 8, 16, 24, 32, 40],
  [5, 11, 20, 26, 38, 47],
  [1, 9, 18, 27, 36, 45],
  [4, 10, 19, 28, 37, 46],
  [8, 14, 21, 29, 38, 48],
  [3, 9, 17, 26, 35, 43],
];

// ─── Helpers ──────────────────────────────────────────────────
function getBallColor(n) {
  if (n <= 9)  return "#e63946";
  if (n <= 19) return "#1d7fc4";
  if (n <= 29) return "#2d9e51";
  if (n <= 39) return "#d97b00";
  return "#8e44ad";
}

function parseDrawInput(raw) {
  const nums = raw
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number);

  const errors = [];
  if (nums.some(isNaN)) errors.push("All values must be numbers.");
  if (nums.length !== DRAW_SIZE) errors.push(`Enter exactly ${DRAW_SIZE} numbers.`);
  if (new Set(nums).size !== nums.length) errors.push("No duplicate numbers allowed.");
  if (nums.some((n) => n < 1 || n > MAX_NUM))
    errors.push(`Numbers must be between 1 and ${MAX_NUM}.`);
  return { nums: [...nums].sort((a, b) => a - b), errors };
}

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/).filter((l) => l.trim());
  const draws = [];
  const errors = [];
  lines.forEach((line, i) => {
    const parts = line.split(/[,\s\t]+/).map((p) => p.trim()).filter(Boolean);
    const datePrefix = /^\d{4}-\d{2}-\d{2}$/.test(parts[0]);
    const numParts = datePrefix ? parts.slice(1) : parts;
    const nums = numParts.map(Number).filter((n) => !isNaN(n) && n >= 1 && n <= MAX_NUM);
    const unique = [...new Set(nums)];
    if (unique.length >= 2) draws.push(unique.sort((a, b) => a - b));
    else errors.push(`Line ${i + 1}: could not parse a valid draw.`);
  });
  return { draws, errors };
}

// ─── Sub-components ───────────────────────────────────────────
function Ball({ n, size = 36, faded = false, badge = null }) {
  const bg = faded ? "rgba(255,255,255,0.07)" : getBallColor(n);
  const color = faded ? "rgba(255,255,255,0.25)" : "#fff";
  return (
    <div style={{
      position: "relative", width: size, height: size, borderRadius: "50%",
      background: bg, color, display: "flex", alignItems: "center",
      justifyContent: "center", fontSize: Math.round(size * 0.38),
      fontWeight: 700, fontFamily: "monospace", flexShrink: 0,
      border: faded ? "1px solid rgba(255,255,255,0.12)" : "none",
      userSelect: "none",
    }}>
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

function SectionCard({ title, accent, children, style: extra = {} }) {
  const borderColor = accent ? `rgba(${accent},0.25)` : "rgba(255,255,255,0.08)";
  const bgColor = accent ? `rgba(${accent},0.05)` : "rgba(255,255,255,0.03)";
  return (
    <div style={{
      border: `1px solid ${borderColor}`, background: bgColor,
      borderRadius: 14, padding: "18px 20px", ...extra,
    }}>
      {title && (
        <h2 style={{ margin: "0 0 14px", fontSize: 15, fontWeight: 600, color: "#c8d0e8" }}>
          {title}
        </h2>
      )}
      {children}
    </div>
  );
}

function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#161b30", border: "1px solid rgba(255,255,255,0.12)",
      borderRadius: 8, padding: "8px 12px", fontSize: 13,
    }}>
      <div style={{ color: "#e8b84b", fontWeight: 600, marginBottom: 4 }}>#{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: "#8a9bb8" }}>
          {p.name}: <span style={{ color: "#f0f4ff", fontWeight: 600 }}>{p.value}</span>
        </div>
      ))}
    </div>
  );
}

const RANGE_KEY = [
  ["#e63946", "1–9"], ["#1d7fc4", "10–19"], ["#2d9e51", "20–29"],
  ["#d97b00", "30–39"], ["#8e44ad", "40–49"],
];

// ─── Main Component ───────────────────────────────────────────
export default function LotteryDashboard() {
  const [draws, setDraws] = useState(DEFAULT_DRAWS);
  const [newDraw, setNewDraw] = useState("");
  const [drawError, setDrawError] = useState("");
  const [strategy, setStrategy] = useState("most-frequent");
  const [suggestions, setSuggestions] = useState([]);
  const [activeTab, setActiveTab] = useState("frequency");
  const [showCSV, setShowCSV] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [csvError, setCsvError] = useState("");

  // ── Analysis (all memoised) ────────────────────────────────

  // Full frequency over all draws
  const frequency = useMemo(() => {
    const f = {};
    for (let i = 1; i <= MAX_NUM; i++) f[i] = 0;
    draws.forEach((d) => d.forEach((n) => f[n]++));
    return f;
  }, [draws]);

  // Chart data — all 49 numbers always present
  const freqChartData = useMemo(
    () => Array.from({ length: MAX_NUM }, (_, i) => ({
      number: i + 1, count: frequency[i + 1],
    })),
    [frequency]
  );

  // Sorted for top/bottom lists
  const freqSorted = useMemo(
    () => [...freqChartData].sort((a, b) => b.count - a.count),
    [freqChartData]
  );

  // Recent-window frequency for hot/cold
  // FIX: "cold" = numbers that did NOT appear in recent draws (not just low-count ones)
  const { hotNumbers, coldNumbers, recentFreqMap } = useMemo(() => {
    const recentDraws = draws.slice(-RECENT_WINDOW);
    const rf = {};
    recentDraws.forEach((d) => d.forEach((n) => { rf[n] = (rf[n] || 0) + 1; }));

    const hot = Object.entries(rf)
      .map(([n, count]) => ({ number: +n, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // True cold: numbers with zero appearances in the window
    const cold = Array.from({ length: MAX_NUM }, (_, i) => i + 1)
      .filter((n) => !rf[n])
      .map((n) => ({ number: n, total: frequency[n] }))
      .sort((a, b) => a.total - b.total)   // rarest overall first
      .slice(0, 12);

    return { hotNumbers: hot, coldNumbers: cold, recentFreqMap: rf };
  }, [draws, frequency]);

  // Pair co-occurrence
  const topPairs = useMemo(() => {
    const pc = {};
    draws.forEach((d) => {
      for (let i = 0; i < d.length; i++)
        for (let j = i + 1; j < d.length; j++) {
          const k = `${d[i]}|${d[j]}`;
          pc[k] = (pc[k] || 0) + 1;
        }
    });
    return Object.entries(pc)
      .map(([k, c]) => { const [a, b] = k.split("|").map(Number); return { a, b, count: c }; })
      .sort((a, b) => b.count - a.count)
      .slice(0, 12);
  }, [draws]);

  // Trend — chunk draws into groups of ~8 and track top-5 numbers
  const { trendData, top5 } = useMemo(() => {
    const t5 = freqSorted.slice(0, 5).map((x) => x.number);
    const sz = Math.max(4, Math.ceil(draws.length / 8));
    const data = [];
    for (let i = 0; i < draws.length; i += sz) {
      const chunk = draws.slice(i, i + sz);
      const cf = {};
      chunk.forEach((d) => d.forEach((n) => { cf[n] = (cf[n] || 0) + 1; }));
      const row = { label: `${i + 1}–${Math.min(i + sz, draws.length)}` };
      t5.forEach((n) => { row[`n${n}`] = cf[n] || 0; });
      data.push(row);
    }
    return { trendData: data, top5: t5 };
  }, [draws, freqSorted]);

  const TREND_COLORS = ["#e8b84b", "#ef4444", "#60a5fa", "#4ade80", "#c084fc"];

  // ── Handlers ──────────────────────────────────────────────

  const addDraw = () => {
    const { nums, errors } = parseDrawInput(newDraw);
    if (errors.length) { setDrawError(errors.join(" ")); return; }
    setDraws((prev) => [...prev, nums]);
    setNewDraw("");
    setDrawError("");
  };

  const removeDraw = (i) => setDraws((prev) => prev.filter((_, idx) => idx !== i));

  const clearData = () => {
    setDraws(DEFAULT_DRAWS);
    setSuggestions([]);
    setDrawError("");
  };

  const applyCSV = () => {
    const { draws: parsed, errors } = parseCSV(csvText);
    if (parsed.length === 0) { setCsvError("No valid draws found. " + errors.join(" ")); return; }
    setDraws(parsed);
    setCsvText("");
    setCsvError("");
    setShowCSV(false);
  };

  // FIX: suggestion logic moved out of render, uses useMemo-ed data, no alerts
  const generateSuggestion = () => {
    let result = [];
    if (strategy === "most-frequent") {
      result = freqSorted.slice(0, DRAW_SIZE).map((x) => x.number);
    } else if (strategy === "least-frequent") {
      result = [...freqSorted].reverse().slice(0, DRAW_SIZE).map((x) => x.number);
    } else {
      // Balanced: 3 hot + 3 cold, fall back to freq-sorted if needed
      const hot = hotNumbers.slice(0, 3).map((x) => x.number);
      const cold = coldNumbers.slice(0, 3).map((x) => x.number);
      const pool = new Set([...hot, ...cold]);
      for (const x of freqSorted) {
        if (pool.size >= DRAW_SIZE) break;
        pool.add(x.number);
      }
      result = [...pool];
    }
    setSuggestions(result.sort((a, b) => a - b));
  };

  // ── Styles ────────────────────────────────────────────────
  const tabStyle = (id) => ({
    padding: "7px 16px", borderRadius: 7, cursor: "pointer", fontSize: 14,
    fontWeight: activeTab === id ? 600 : 400, whiteSpace: "nowrap",
    background: activeTab === id ? "rgba(232,184,75,0.13)" : "transparent",
    color: activeTab === id ? "#e8b84b" : "#6b7694",
    border: `1px solid ${activeTab === id ? "rgba(232,184,75,0.4)" : "transparent"}`,
  });

  const inputBase = {
    background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.13)",
    borderRadius: 8, color: "#f0f4ff", outline: "none", fontSize: 13, padding: "9px 13px",
  };

  const btnGold = {
    padding: "9px 16px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600,
    background: "rgba(232,184,75,0.18)", border: "1px solid rgba(232,184,75,0.45)", color: "#e8b84b",
  };

  const btnGhost = {
    padding: "9px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13,
    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#8a9bb8",
  };

  const twoCol = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 };

  // ── Render ────────────────────────────────────────────────
  return (
    <div style={{
      minHeight: "100vh", background: "#0b0d1a", color: "#f0f4ff",
      fontFamily: "system-ui, -apple-system, sans-serif", paddingBottom: 64,
    }}>

      {/* Header */}
      <div style={{ background: "#0f1226", borderBottom: "1px solid rgba(255,255,255,0.07)", padding: "18px 24px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>
              <span style={{ color: "#e8b84b" }}>Lottery</span> Dashboard
            </h1>
            <p style={{ margin: "3px 0 0", fontSize: 13, color: "#6b7694" }}>
              {draws.length} draws loaded · 6 / {MAX_NUM}
            </p>
          </div>
          <button onClick={clearData} style={{ ...btnGhost, color: "#6b7694" }}>Reset data</button>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "22px 16px 0", display: "flex", flexDirection: "column", gap: 16 }}>

        {/* ── Add Draw ── */}
        <SectionCard title="Add New Draw">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: drawError ? 8 : 0 }}>
            <input
              value={newDraw}
              onChange={(e) => { setNewDraw(e.target.value); setDrawError(""); }}
              onKeyDown={(e) => e.key === "Enter" && addDraw()}
              placeholder={`6 numbers, 1–${MAX_NUM}, comma or space separated`}
              style={{ ...inputBase, flex: "1 1 260px" }}
            />
            <button onClick={addDraw} style={btnGold}>Add Draw</button>
            <button onClick={() => setShowCSV((v) => !v)} style={btnGhost}>
              {showCSV ? "Hide" : "Paste CSV"}
            </button>
          </div>

          {/* Inline validation — no alerts */}
          {drawError && (
            <div style={{ fontSize: 12, color: "#f87171", marginTop: 6, padding: "6px 10px", background: "rgba(248,113,113,0.08)", borderRadius: 6 }}>
              {drawError}
            </div>
          )}

          {showCSV && (
            <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
              <textarea
                value={csvText}
                onChange={(e) => { setCsvText(e.target.value); setCsvError(""); }}
                placeholder={"One draw per line:\n4,8,11,19,27,33\n2024-01-15, 2,7,15,19,25,30"}
                style={{ ...inputBase, width: "100%", minHeight: 80, resize: "vertical", boxSizing: "border-box" }}
              />
              {csvError && (
                <div style={{ fontSize: 12, color: "#f87171", padding: "6px 10px", background: "rgba(248,113,113,0.08)", borderRadius: 6 }}>
                  {csvError}
                </div>
              )}
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={applyCSV} style={btnGold}>Apply CSV</button>
                <button onClick={() => { setShowCSV(false); setCsvText(""); setCsvError(""); }} style={btnGhost}>Cancel</button>
              </div>
            </div>
          )}
        </SectionCard>

        {/* ── Suggestions ── */}
        <SectionCard title="Number Suggestions">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
            {[
              ["most-frequent", "Most Frequent"],
              ["least-frequent", "Least Frequent (Overdue)"],
              ["balanced", "Balanced Mix"],
            ].map(([id, label]) => (
              <button key={id} onClick={() => { setStrategy(id); setSuggestions([]); }}
                style={{
                  ...btnGhost, color: strategy === id ? "#e8b84b" : "#8a9bb8",
                  background: strategy === id ? "rgba(232,184,75,0.1)" : "rgba(255,255,255,0.05)",
                  border: `1px solid ${strategy === id ? "rgba(232,184,75,0.4)" : "rgba(255,255,255,0.1)"}`,
                  fontSize: 13,
                }}>
                {label}
              </button>
            ))}
            <button onClick={generateSuggestion} style={{ ...btnGold, marginLeft: "auto" }}>
              Generate
            </button>
          </div>

          {suggestions.length > 0 ? (
            <>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", padding: "16px 0" }}>
                {suggestions.map((n) => (
                  <div key={n} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
                    <Ball n={n} size={52} />
                    <span style={{ fontSize: 11, color: "#6b7694" }}>{frequency[n]}×</span>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 8, padding: "10px 13px", borderRadius: 8, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                <span style={{ fontSize: 12, color: "#6b7694", lineHeight: 1.6 }}>
                  <strong style={{ color: "#8a9bb8" }}>Disclaimer: </strong>
                  These are statistical observations only. Lottery draws are independent random events —
                  no past result influences future ones. This tool cannot improve your odds of winning. Play responsibly.
                </span>
              </div>
            </>
          ) : (
            <p style={{ margin: 0, fontSize: 13, color: "#6b7694" }}>
              Select a strategy and click Generate to see suggested numbers.
            </p>
          )}
        </SectionCard>

        {/* ── Tabs ── */}
        <div style={{ display: "flex", gap: 5, overflowX: "auto", paddingBottom: 2, scrollbarWidth: "none" }}>
          {[["frequency","Frequency"],["hotcold","Hot & Cold"],["pairs","Pairs"],["trends","Trends"],["history","Draw History"]].map(([id, l]) => (
            <button key={id} onClick={() => setActiveTab(id)} style={tabStyle(id)}>{l}</button>
          ))}
        </div>

        {/* ══ Frequency ══ */}
        {activeTab === "frequency" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <SectionCard title={`All numbers — frequency across ${draws.length} draws`}>
              {/* FIX: show all 49 numbers, not just those that appeared */}
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={freqChartData} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="number" tick={{ fill: "#6b7694", fontSize: 10 }} interval={4} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: "#6b7694", fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                  <Bar dataKey="count" name="Times drawn" radius={[2, 2, 0, 0]}>
                    {freqChartData.map((e, i) => (
                      <Cell key={i} fill={getBallColor(e.number)} fillOpacity={0.8} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 10, justifyContent: "center" }}>
                {RANGE_KEY.map(([c, l]) => (
                  <span key={l} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#6b7694" }}>
                    <span style={{ width: 10, height: 10, borderRadius: 2, background: c, display: "inline-block", flexShrink: 0 }} />{l}
                  </span>
                ))}
              </div>
            </SectionCard>

            <div style={twoCol}>
              <SectionCard title="Most drawn" accent="239,68,68">
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {freqSorted.slice(0, 10).map(({ number, count }) => (
                    <div key={number} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                      <Ball n={number} badge={count} />
                      <span style={{ fontSize: 10, color: "#6b7694" }}>{((count / draws.length) * 100).toFixed(0)}%</span>
                    </div>
                  ))}
                </div>
              </SectionCard>
              <SectionCard title="Least drawn" accent="96,165,250">
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {[...freqSorted].reverse().slice(0, 10).map(({ number, count }) => (
                    <div key={number} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                      <Ball n={number} badge={count} faded={count === 0} />
                      <span style={{ fontSize: 10, color: "#6b7694" }}>{((count / draws.length) * 100).toFixed(0)}%</span>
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
              <SectionCard title={`Hot numbers — last ${Math.min(RECENT_WINDOW, draws.length)} draws`} accent="239,68,68">
                {hotNumbers.length === 0
                  ? <p style={{ margin: 0, color: "#6b7694", fontSize: 13 }}>Not enough data yet.</p>
                  : <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {hotNumbers.map(({ number, count }) => (
                        <div key={number} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                          <Ball n={number} badge={`${count}×`} />
                        </div>
                      ))}
                    </div>
                }
              </SectionCard>

              {/* FIX: cold = truly absent from recent draws, not lowest-count among recent */}
              <SectionCard title={`Cold numbers — absent from last ${Math.min(RECENT_WINDOW, draws.length)} draws`} accent="96,165,250">
                {coldNumbers.length === 0
                  ? <p style={{ margin: 0, color: "#6b7694", fontSize: 13 }}>All numbers appeared recently.</p>
                  : <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {coldNumbers.map(({ number, total }) => (
                        <div key={number} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                          <Ball n={number} faded badge={total} />
                          <span style={{ fontSize: 10, color: "#6b7694" }}>{total}× ever</span>
                        </div>
                      ))}
                    </div>
                }
              </SectionCard>
            </div>

            {/* Recent-window bar chart with correct colors */}
            <SectionCard title={`Appearance count in last ${Math.min(RECENT_WINDOW, draws.length)} draws`}>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart
                  data={Array.from({ length: MAX_NUM }, (_, i) => ({ number: i + 1, count: recentFreqMap[i + 1] || 0 }))}
                  margin={{ top: 4, right: 4, left: -22, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="number" tick={{ fill: "#6b7694", fontSize: 10 }} interval={4} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: "#6b7694", fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                  <Bar dataKey="count" name="Recent appearances" radius={[2, 2, 0, 0]}>
                    {Array.from({ length: MAX_NUM }, (_, i) => i + 1).map((n, i) => {
                      const c = recentFreqMap[n] || 0;
                      const isHot = hotNumbers.some((h) => h.number === n);
                      return <Cell key={i} fill={c === 0 ? "#60a5fa" : isHot ? "#ef4444" : "#e8b84b"} fillOpacity={0.75} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", gap: 14, marginTop: 8, flexWrap: "wrap" }}>
                {[["#ef4444","Hot (appeared frequently)"],["#e8b84b","Appeared (1×)"],["#60a5fa","Cold (absent)"]].map(([c,l]) => (
                  <span key={l} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#6b7694" }}>
                    <span style={{ width: 10, height: 10, borderRadius: 2, background: c, display: "inline-block" }} />{l}
                  </span>
                ))}
              </div>
            </SectionCard>
          </div>
        )}

        {/* ══ Pairs ══ */}
        {activeTab === "pairs" && (
          <SectionCard title={`Top co-occurring pairs across ${draws.length} draws`}>
            {topPairs.length === 0 ? (
              <p style={{ color: "#6b7694", fontSize: 13, margin: 0 }}>Add more draws to see pair analysis.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                {topPairs.map(({ a, b, count }, i) => (
                  <div key={`${a}-${b}`} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 12, color: "#6b7694", width: 22, textAlign: "right", flexShrink: 0 }}>#{i + 1}</span>
                    <Ball n={a} size={30} />
                    <Ball n={b} size={30} />
                    <div style={{ flex: 1, height: 6, background: "rgba(255,255,255,0.06)", borderRadius: 4, overflow: "hidden" }}>
                      <div style={{
                        height: "100%", borderRadius: 4,
                        background: i < 3 ? "#e8b84b" : i < 6 ? "rgba(232,184,75,0.5)" : "rgba(255,255,255,0.2)",
                        width: `${Math.round((count / topPairs[0].count) * 100)}%`,
                      }} />
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 600, color: i < 3 ? "#e8b84b" : "#8a9bb8", minWidth: 32, textAlign: "right" }}>
                      {count}×
                    </span>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        )}

        {/* ══ Trends ══ */}
        {activeTab === "trends" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <SectionCard title="Top 5 numbers — frequency over time">
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
                {top5.map((n, i) => (
                  <span key={n} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: "#8a9bb8" }}>
                    <span style={{ width: 10, height: 10, borderRadius: 2, background: TREND_COLORS[i], display: "inline-block" }} />
                    #{n} ({frequency[n]}× total)
                  </span>
                ))}
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={trendData} margin={{ top: 4, right: 16, left: -22, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="label" tick={{ fill: "#6b7694", fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: "#6b7694", fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTip />} />
                  {top5.map((n, i) => (
                    <Line key={n} type="monotone" dataKey={`n${n}`} name={`#${n}`}
                      stroke={TREND_COLORS[i]} strokeWidth={2}
                      dot={{ r: 3, fill: TREND_COLORS[i], strokeWidth: 0 }}
                      activeDot={{ r: 5 }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </SectionCard>
          </div>
        )}

        {/* ══ Draw History ══ */}
        {activeTab === "history" && (
          <SectionCard title={`All draws (${draws.length})`}>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[...draws].reverse().map((draw, i) => {
                const realIdx = draws.length - 1 - i;
                return (
                  <div key={realIdx} style={{
                    display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap",
                    padding: "6px 0", borderBottom: "1px solid rgba(255,255,255,0.05)",
                  }}>
                    <span style={{ fontSize: 12, color: "#6b7694", minWidth: 60, flexShrink: 0 }}>
                      Draw {realIdx + 1}
                    </span>
                    <div style={{ display: "flex", gap: 5, flex: 1 }}>
                      {draw.map((n) => <Ball key={n} n={n} size={28} />)}
                    </div>
                    <button
                      onClick={() => removeDraw(realIdx)}
                      style={{
                        background: "none", border: "none", color: "#6b7694",
                        cursor: "pointer", fontSize: 16, padding: "0 4px", lineHeight: 1,
                      }}
                      title="Remove draw"
                    >×</button>
                  </div>
                );
              })}
            </div>
          </SectionCard>
        )}

      </div>
    </div>
  );
}