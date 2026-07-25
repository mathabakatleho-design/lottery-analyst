/**
 * IntelligenceReport.jsx — Bokamoso LottoVision v1.2.0
 * Intelligence Edition
 * ─────────────────────────────────────────────────────────────
 * Renders a structured, professional intelligence report from
 * the output of intelligenceEngine.generateIntelligenceReport()
 */
import { useState } from "react";

// ── Ball chip ─────────────────────────────────────────────────
function BallChip({ n, size = 30, t }) {
  function ballColor(n) {
    if (n <= 9)  return "#e63946";
    if (n <= 19) return "#1d7fc4";
    if (n <= 29) return "#2d9e51";
    if (n <= 39) return "#d97b00";
    if (n <= 49) return "#8e44ad";
    if (n <= 59) return "#0891b2";
    return "#be185d";
  }
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: ballColor(n), color: "#fff",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: Math.round(size * 0.38), fontWeight: 700,
      fontFamily: "monospace", flexShrink: 0, userSelect: "none",
    }}>{n}</div>
  );
}

// ── Confidence Badge ──────────────────────────────────────────
function ConfidenceBadge({ confidence, t }) {
  return (
    <div style={{
      display: "inline-flex", alignItems: "center", gap: 10,
      background: `${confidence.color}18`,
      border: `1px solid ${confidence.color}44`,
      borderRadius: 10, padding: "10px 16px",
    }}>
      <div style={{ position: "relative", width: 44, height: 44, flexShrink: 0 }}>
        <svg viewBox="0 0 44 44" width="44" height="44">
          <circle cx="22" cy="22" r="18" fill="none" stroke={t.border} strokeWidth="4"/>
          <circle cx="22" cy="22" r="18" fill="none"
            stroke={confidence.color} strokeWidth="4"
            strokeDasharray={`${(confidence.score / 100) * 113} 113`}
            strokeLinecap="round"
            transform="rotate(-90 22 22)"
            style={{ transition: "stroke-dasharray 0.8s ease" }}
          />
          <text x="22" y="26" textAnchor="middle" fill={confidence.color}
            fontSize="11" fontWeight="800" fontFamily="system-ui">
            {confidence.score}
          </text>
        </svg>
      </div>
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, color: confidence.color }}>
          {confidence.label} Confidence
        </div>
        <div style={{ fontSize: 12, color: t.textMuted, maxWidth: 260 }}>
          {confidence.desc}
        </div>
      </div>
    </div>
  );
}

// ── Section card ──────────────────────────────────────────────
function ReportCard({ icon, title, accentColor, children, t, collapsed = false }) {
  const [open, setOpen] = useState(!collapsed);
  return (
    <div style={{
      background: t.card,
      border: `1px solid ${accentColor ? `${accentColor}28` : t.cardBorder}`,
      borderLeft: `3px solid ${accentColor || t.accent}`,
      borderRadius: 12, overflow: "hidden",
    }}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          width: "100%", display: "flex", alignItems: "center", gap: 10,
          padding: "14px 18px", background: "none", border: "none",
          cursor: "pointer", textAlign: "left",
        }}
      >
        <span style={{ fontSize: 18, flexShrink: 0 }}>{icon}</span>
        <span style={{ flex: 1, fontSize: 14, fontWeight: 700, color: t.text }}>{title}</span>
        <span style={{ fontSize: 12, color: t.textMuted, transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>▾</span>
      </button>
      {open && (
        <div style={{ padding: "0 18px 16px", borderTop: `1px solid ${t.cardBorder}` }}>
          <div style={{ height: 14 }} />
          {children}
        </div>
      )}
    </div>
  );
}

// ── Insight pill ──────────────────────────────────────────────
function InsightPill({ text, color, t }) {
  return (
    <div style={{
      padding: "8px 14px", borderRadius: 8,
      background: `${color}12`, border: `1px solid ${color}30`,
      fontSize: 13, color: t.textDim, lineHeight: 1.65,
    }}>
      <span style={{ color, fontWeight: 700, marginRight: 6 }}>›</span>{text}
    </div>
  );
}

// ── Number row ────────────────────────────────────────────────
function NumberRow({ numbers, label, color, t, size = 28 }) {
  return (
    <div style={{ marginBottom: 10 }}>
      {label && <div style={{ fontSize: 11, fontWeight: 700, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>{label}</div>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {numbers.map((item) => {
          const n = typeof item === "number" ? item : item.number;
          const badge = typeof item === "object" ? (item.recentCount ?? item.count ?? item.total ?? null) : null;
          return (
            <div key={n} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
              <BallChip n={n} size={size} t={t} />
              {badge != null && <span style={{ fontSize: 10, color: color || t.textMuted }}>{badge}×</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Stat grid ─────────────────────────────────────────────────
function StatGrid({ items, t }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))", gap: 8, marginBottom: 12 }}>
      {items.map(([label, value, color]) => (
        <div key={label} style={{ background: t.surface ?? t.bg, border: `1px solid ${t.cardBorder}`, borderRadius: 8, padding: "10px 12px" }}>
          <div style={{ fontSize: 10, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 3 }}>{label}</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: color || t.accent, lineHeight: 1 }}>{value}</div>
        </div>
      ))}
    </div>
  );
}

// ── Bar row ───────────────────────────────────────────────────
function BarRow({ label, value, max, color, t }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 7 }}>
      <span style={{ fontSize: 13, color: t.textDim, minWidth: 80 }}>{label}</span>
      <div style={{ flex: 1, height: 7, background: t.trackBg, borderRadius: 4, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: color || t.accent, borderRadius: 4, transition: "width 0.5s ease" }} />
      </div>
      <span style={{ fontSize: 12, fontWeight: 600, color: color || t.accent, minWidth: 30, textAlign: "right" }}>{value}</span>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────
export default function IntelligenceReport({ report, t, onClose }) {
  if (!report) return null;
  const {
    meta, confidence, executiveSummary,
    frequencyAnalysis, hotAnalysis, coldAnalysis,
    gapAnalysis, pairAnalysis, distributionAnalysis,
    strategyRecommendation, topScoredNumbers, responsibleNotice,
  } = report;

  const STRATEGY_COLORS = {
    "most-frequent":  "#e8b84b",
    "least-frequent": "#60a5fa",
    "balanced":       "#4ade80",
    "score-based":    "#c084fc",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

      {/* ── Report header ── */}
      <div style={{
        background: t.surface ?? t.bg,
        border: `1px solid ${t.accentBorder}`,
        borderRadius: 14, padding: "20px 22px",
      }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: t.accent, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>
              🧠 Bokamoso Intelligence Report
            </div>
            <h2 style={{ margin: "0 0 4px", fontSize: 20, fontWeight: 800, color: t.text, letterSpacing: "-0.02em" }}>
              {meta.lotteryFull}
            </h2>
            <p style={{ margin: 0, fontSize: 13, color: t.textMuted }}>
              {meta.totalDraws} draws · {meta.format} · Generated {meta.generatedAt} · v{meta.version}
            </p>
          </div>
          {onClose && (
            <button onClick={onClose} style={{ background: "none", border: `1px solid ${t.cardBorder}`, borderRadius: 8, color: t.textMuted, fontSize: 18, cursor: "pointer", padding: "2px 10px", lineHeight: 1 }}>×</button>
          )}
        </div>

        {/* Confidence badge */}
        <div style={{ marginTop: 16 }}>
          <ConfidenceBadge confidence={confidence} t={t} />
        </div>
      </div>

      {/* ── Executive Summary ── */}
      <ReportCard icon="📋" title="Executive Summary" accentColor={t.accent} t={t}>
        <p style={{ margin: 0, fontSize: 14, color: t.textDim, lineHeight: 1.8 }}>
          {executiveSummary}
        </p>
      </ReportCard>

      {/* ── Frequency Analysis ── */}
      <ReportCard icon="📊" title="Frequency Analysis" accentColor="#e8b84b" t={t}>
        <StatGrid t={t} items={[
          ["Expected / number", frequencyAnalysis.expectedFrequency, "#e8b84b"],
          ["Above average",     frequencyAnalysis.aboveExpected,     "#4ade80"],
          ["Below average",     frequencyAnalysis.belowExpected,     "#f87171"],
          ["Near average",      frequencyAnalysis.atExpected,        "#60a5fa"],
        ]} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
          <div>
            <NumberRow numbers={frequencyAnalysis.topFive} label="Top 5 most drawn" color="#e8b84b" t={t} />
          </div>
          <div>
            <NumberRow numbers={frequencyAnalysis.bottomFive} label="Top 5 least drawn" color="#60a5fa" t={t} />
          </div>
        </div>

        <InsightPill text={frequencyAnalysis.insight} color="#e8b84b" t={t} />
      </ReportCard>

      {/* ── Hot Numbers ── */}
      <ReportCard icon="🔥" title={`Hot Numbers — Last ${hotAnalysis.window} Draws`} accentColor="#ef4444" t={t}>
        {hotAnalysis.numbers.length > 0
          ? <>
              <NumberRow numbers={hotAnalysis.numbers} label="Hot numbers (recent count shown)" color="#ef4444" t={t} />
              <InsightPill text={hotAnalysis.insight} color="#ef4444" t={t} />
            </>
          : <p style={{ margin: 0, color: t.textMuted, fontSize: 13 }}>{hotAnalysis.insight}</p>
        }
      </ReportCard>

      {/* ── Cold Numbers ── */}
      <ReportCard icon="❄️" title={`Cold Numbers — Absent from Last ${coldAnalysis.window} Draws`} accentColor="#60a5fa" t={t}>
        {coldAnalysis.numbers.length > 0
          ? <>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
                {coldAnalysis.numbers.map((c) => (
                  <div key={c.number} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                    <div style={{
                      width: 30, height: 30, borderRadius: "50%",
                      background: "rgba(96,165,250,0.15)", border: "1px solid rgba(96,165,250,0.4)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 11, fontWeight: 700, color: "#60a5fa", fontFamily: "monospace",
                    }}>{c.number}</div>
                    <span style={{ fontSize: 10, color: t.textMuted, whiteSpace: "nowrap" }}>{c.lastSeen}</span>
                  </div>
                ))}
              </div>
              {coldAnalysis.neverDrawnCount > 0 && (
                <div style={{ fontSize: 12, color: "#60a5fa", marginBottom: 10, fontWeight: 600 }}>
                  ⚠ {coldAnalysis.neverDrawnCount} number{coldAnalysis.neverDrawnCount > 1 ? "s" : ""} never drawn in this dataset
                </div>
              )}
              <InsightPill text={coldAnalysis.insight} color="#60a5fa" t={t} />
            </>
          : <p style={{ margin: 0, color: t.textMuted, fontSize: 13 }}>{coldAnalysis.insight}</p>
        }
      </ReportCard>

      {/* ── Gap Analysis ── */}
      <ReportCard icon="⏱" title="Gap Analysis — Overdue Numbers" accentColor="#fb923c" t={t} collapsed>
        {gapAnalysis.overdueNumbers.length > 0
          ? <>
              <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 12 }}>
                {gapAnalysis.overdueNumbers.map((g) => (
                  <div key={g.number} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <BallChip n={g.number} size={26} t={t} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", gap: 6, marginBottom: 3 }}>
                        <span style={{ fontSize: 12, color: t.textDim }}>Current gap: <strong style={{ color: "#fb923c" }}>{g.currentGap}</strong></span>
                        <span style={{ fontSize: 12, color: t.textMuted }}>· Avg: {g.avgGap}</span>
                        <span style={{ fontSize: 12, color: "#fb923c", fontWeight: 700 }}>· {g.ratio}×</span>
                      </div>
                      <div style={{ height: 5, background: t.trackBg, borderRadius: 3, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${Math.min(100, (g.ratio / 3) * 100)}%`, background: g.ratio >= 2.5 ? "#ef4444" : "#fb923c", borderRadius: 3 }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <InsightPill text={gapAnalysis.insight} color="#fb923c" t={t} />
            </>
          : <p style={{ margin: 0, color: t.textMuted, fontSize: 13 }}>{gapAnalysis.insight}</p>
        }
      </ReportCard>

      {/* ── Pair Analysis ── */}
      <ReportCard icon="🔗" title="Pair Analysis — Top Co-occurring Numbers" accentColor="#c084fc" t={t} collapsed>
        {pairAnalysis.topPairs.length > 0
          ? <>
              <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 12 }}>
                {pairAnalysis.topPairs.slice(0, 6).map((p, i) => (
                  <div key={`${p.a}-${p.b}`} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 11, color: t.textMuted, width: 20, textAlign: "right", flexShrink: 0 }}>#{i + 1}</span>
                    <BallChip n={p.a} size={24} t={t} />
                    <BallChip n={p.b} size={24} t={t} />
                    <div style={{ flex: 1, height: 5, background: t.trackBg, borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${(p.count / pairAnalysis.topPairs[0].count) * 100}%`, background: i < 3 ? "#c084fc" : "#c084fc66", borderRadius: 3 }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: i < 3 ? "#c084fc" : t.textMuted, minWidth: 30, textAlign: "right" }}>{p.count}×</span>
                  </div>
                ))}
              </div>
              <InsightPill text={pairAnalysis.insight} color="#c084fc" t={t} />
            </>
          : <p style={{ margin: 0, color: t.textMuted, fontSize: 13 }}>{pairAnalysis.insight}</p>
        }
      </ReportCard>

      {/* ── Distribution Analysis ── */}
      <ReportCard icon="📐" title="Distribution Analysis" accentColor="#4ade80" t={t} collapsed>
        {distributionAnalysis.sumStats
          ? <>
              <StatGrid t={t} items={[
                ["Avg Sum",          distributionAnalysis.sumStats.avg,       "#4ade80"],
                ["Min Sum",          distributionAnalysis.sumStats.min,       "#60a5fa"],
                ["Max Sum",          distributionAnalysis.sumStats.max,       "#f87171"],
                ["Ideal Sum",        distributionAnalysis.sumStats.ideal,     "#e8b84b"],
                ["Near-ideal draws", distributionAnalysis.nearIdealCount,     "#4ade80"],
                ["Odd/Even Split",   distributionAnalysis.mostCommonSplit,    "#c084fc"],
              ]} />
              <InsightPill text={distributionAnalysis.insight} color="#4ade80" t={t} />
            </>
          : <p style={{ margin: 0, color: t.textMuted, fontSize: 13 }}>{distributionAnalysis.insight}</p>
        }
      </ReportCard>

      {/* ── Top Scored Numbers ── */}
      {topScoredNumbers.length > 0 && (
        <ReportCard icon="⚡" title="Score Engine — Top Ranked Numbers" accentColor="#e8b84b" t={t}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
            {topScoredNumbers.map((s, i) => (
              <div key={s.n} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <BallChip n={s.n} size={34} t={t} />
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: t.accent }}>{s.total}</span>
                  <span style={{ fontSize: 9, color: t.textMuted }}>score</span>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            {topScoredNumbers.slice(0, 3).map((s) => (
              <div key={s.n} style={{ display: "grid", gridTemplateColumns: "60px 1fr 1fr 1fr 1fr", gap: 6, alignItems: "center", fontSize: 11, color: t.textMuted }}>
                <span style={{ color: t.textDim, fontWeight: 600 }}>#{s.n}</span>
                <span>Freq: <strong style={{ color: t.accent }}>{s.freq}</strong></span>
                <span>Recent: <strong style={{ color: "#60a5fa" }}>{s.recency}</strong></span>
                <span>Due: <strong style={{ color: "#ef4444" }}>{s.due}</strong></span>
                <span>Pair: <strong style={{ color: "#4ade80" }}>{s.pair}</strong></span>
              </div>
            ))}
          </div>
        </ReportCard>
      )}

      {/* ── Strategy Recommendation ── */}
      <ReportCard icon="🎯" title="Strategy Recommendation" accentColor="#4ade80" t={t}>
        <div style={{
          background: `${STRATEGY_COLORS[strategyRecommendation.recommended] ?? "#e8b84b"}15`,
          border: `1px solid ${STRATEGY_COLORS[strategyRecommendation.recommended] ?? "#e8b84b"}35`,
          borderRadius: 10, padding: "14px 16px", marginBottom: 12,
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: STRATEGY_COLORS[strategyRecommendation.recommended] ?? t.accent, marginBottom: 6 }}>
            Recommended: {strategyRecommendation.label}
          </div>
          <p style={{ margin: 0, fontSize: 13, color: t.textDim, lineHeight: 1.7 }}>
            {strategyRecommendation.reason}
          </p>
        </div>

        {strategyRecommendation.alternatives.length > 0 && (
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 7 }}>Alternatives</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              {strategyRecommendation.alternatives.map((a) => (
                <div key={a.id} style={{ display: "flex", gap: 10, fontSize: 13, color: t.textDim, alignItems: "flex-start" }}>
                  <span style={{ color: STRATEGY_COLORS[a.id] ?? t.accent, fontWeight: 700, flexShrink: 0 }}>•</span>
                  <span><strong style={{ color: t.text }}>{a.label}</strong> — {a.note}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </ReportCard>

      {/* ── Responsible Gaming Notice ── */}
      <div style={{
        background: "rgba(248,113,113,0.06)",
        border: "1px solid rgba(248,113,113,0.2)",
        borderRadius: 12, padding: "16px 18px",
      }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#f87171", marginBottom: 8 }}>
          ⚠️ {responsibleNotice.headline}
        </div>
        <p style={{ margin: "0 0 8px", fontSize: 13, color: t.textDim, lineHeight: 1.75 }}>
          {responsibleNotice.body}
        </p>
        <p style={{ margin: 0, fontSize: 12, color: t.textMuted, fontWeight: 600 }}>
          🆘 {responsibleNotice.helpLine}
        </p>
      </div>

    </div>
  );
}
