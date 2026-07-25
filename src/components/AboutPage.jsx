/**
 * AboutPage.jsx — Bokamoso LottoVision v1.2.0
 * Intelligence Edition
 * ─────────────────────────────────────────────────────────────
 * Redesigned to reflect Basotho identity and Bokamoso Hub
 * branding. Replaces the Setswana reference with accurate
 * Sesotho context and Kingdom of Lesotho origin.
 */
import { APP_VERSION, APP_EDITION, APP_HUB, APP_ORIGIN, APP_BUILD_YEAR } from "../version";

const VERSION_HISTORY = [
  {
    version: "1.3.0",
    label:   "Football Edition",
    date:    APP_BUILD_YEAR,
    status:  "current",
    changes: [
      "Football Analysis page — 15 competitions, 120+ teams",
      "All major European leagues: PL, La Liga, Bundesliga, Serie A, Ligue 1",
      "Eredivisie, Primeira Liga, Scottish Premiership, Belgian Pro League, Süper Lig",
      "UEFA Champions League and Europa League support",
      "Head-to-head record analysis with seeded match history",
      "Recent form analysis (last 10 matches per team)",
      "Match Intelligence Report: H2H, form, goals, markets, strategy",
      "Match outcome probabilities (Home Win / Draw / Away Win)",
      "Key market estimates: BTTS, Over/Under 2.5, clean sheets",
      "Team search and region filter in the football selector",
      "40+ pre-seeded famous rivalries (El Clásico, Der Klassiker, Old Firm…)",
      "Bumped to v1.3.0",
    ],
  },
  {
    version: "1.2.0",
    label:   "Intelligence Edition",
    date:    APP_BUILD_YEAR,
    status:  "previous",
    changes: [
      "Fully local Intelligence Engine — no Claude or internet required",
      "New Intelligence Report with 8 analytical dimensions",
      "Confidence Index scoring system (0–100)",
      "Strategy Recommendation engine",
      "Removed all external AI API dependencies",
      "Redesigned About page with Basotho identity",
      "Cleaner codebase — removed legacy AI helpers",
      "Visual polish: cards, typography, spacing",
      "Version management centralised in version.js",
    ],
  },
  {
    version: "1.1.0-beta",
    label:   "Persistence Edition",
    date:    "2025",
    status:  "previous",
    changes: [
      "Lottery Selector — 14 real-world lottery formats",
      "Saved Predictions with tag, note, and CSV export",
      "localStorage persistence per lottery",
      "Performance Tracker — match predictions vs results",
      "PDF export (jsPDF, browser-side)",
      "Excel export — 8-sheet workbook (SheetJS)",
      "UK 49s historical database (200 lunchtime + 200 teatime)",
      "SA lottery historical database (all 5 formats)",
      "Automated draw import: CSV, JSON, File upload",
      "Predictions page with 3-tab management view",
    ],
  },
  {
    version: "1.0.1",
    label:   "Rebrand Edition",
    date:    "2025",
    status:  "previous",
    changes: [
      "Full rebrand to Bokamoso LottoVision",
      "Professional landing page",
      "Global header, footer, and navigation",
      "About, Disclaimer pages",
      "Favicon and SVG logo",
      "Score-based suggestion strategy",
      "Subset draw analysis mode",
      "Centralised version management",
    ],
  },
  {
    version: "1.0.0",
    label:   "Initial Release",
    date:    "2025",
    status:  "previous",
    changes: [
      "Frequency, Hot & Cold, Pairs, Trends, Stats tabs",
      "Ball picker for manual draw entry",
      "Heatmap, Gap Analysis, Score Engine tabs",
      "Wheel Generator (full, key, abbreviated)",
      "Historical Match Checker",
      "CSV import and export",
      "Dark and light theme",
      "6 lottery format presets",
    ],
  },
];

const VALUES = [
  { icon: "🎯", title: "Data-First",       color: "#e8b84b", desc: "Every feature is grounded in real statistical methods — no pseudo-science, no misleading claims about lottery prediction." },
  { icon: "🔒", title: "Transparent",      color: "#60a5fa", desc: "We are upfront that lottery draws are random. Our tools illuminate historical patterns — they do not and cannot predict outcomes." },
  { icon: "🌍", title: "African-Built",    color: "#4ade80", desc: "Built in the Kingdom of Lesotho as part of the Bokamoso Hub initiative — proof that world-class digital products can be created anywhere." },
  { icon: "🧠", title: "Local-First",      color: "#c084fc", desc: "Version 1.2.0 removed all dependency on external AI APIs. The Intelligence Engine runs entirely in your browser — private and offline-capable." },
  { icon: "♿", title: "Accessible",       color: "#fb923c", desc: "Free to use, no account required, no paywall. Professional-grade analysis tools for everyone." },
  { icon: "📊", title: "Statistically Honest", color: "#f87171", desc: "Every insight includes a confidence rating. We tell you when the data is thin, and we always remind you that lottery draws are random events." },
];

const TOOLS = [
  ["Frequency Analysis",    "Bar chart of all numbers across the full draw history."],
  ["Hot & Cold Numbers",    "Numbers running above or below their recent average."],
  ["Pair Heatmap",          "Which number pairs appear together most often."],
  ["Trend Chart",           "Top 5 numbers tracked across grouped time windows."],
  ["Draw Statistics",       "Sum distribution, odd/even balance, consecutive pairs."],
  ["Heatmap Grid",          "All numbers coloured by frequency intensity."],
  ["Gap Analysis",          "Time between each number's appearances — overdue indicator."],
  ["Score Engine",          "Composite 0–100 score: frequency + recency + gap + pairs."],
  ["🧠 Intelligence Report","Local engine: 8 dimensions, confidence index, strategy."],
  ["Wheel Generator",       "Full, key-number and abbreviated pair-covering wheels."],
  ["Historical Matcher",    "Check any numbers against all historical draws."],
  ["Subset Analysis",       "Isolate specific draws for targeted comparison."],
  ["Saved Predictions",     "Tag, note, and track your generated picks over time."],
  ["Performance Tracker",   "Compare saved predictions against actual draw results."],
  ["⚽ Football H2H",        "Head-to-head records across 15 competitions and 120+ teams."],
  ["Match Intelligence",     "Outcome probabilities, form analysis, BTTS, over/under markets."],
];

export default function AboutPage({ isDark }) {
  const bg        = isDark ? "#0b0d1a"                 : "#eef0f8";
  const surface   = isDark ? "#0f1226"                 : "#ffffff";
  const text      = isDark ? "#f0f4ff"                 : "#1a1d2e";
  const textDim   = isDark ? "#8a9bb8"                 : "#475569";
  const textMuted = isDark ? "#6b7694"                 : "#64748b";
  const accent    = isDark ? "#e8b84b"                 : "#a07200";
  const border    = isDark ? "rgba(255,255,255,0.07)"  : "rgba(0,0,0,0.08)";
  const card      = isDark ? "rgba(255,255,255,0.028)" : "#ffffff";

  const Section = ({ label, title, children }) => (
    <div style={{ marginBottom: 56 }}>
      {label && (
        <div style={{ fontSize: 11, fontWeight: 700, color: accent, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>{label}</div>
      )}
      {title && (
        <h2 style={{ fontSize: "clamp(20px, 3.5vw, 30px)", fontWeight: 800, letterSpacing: "-0.02em", color: text, marginBottom: 22, lineHeight: 1.2 }}>{title}</h2>
      )}
      {children}
    </div>
  );

  return (
    <div style={{ background: bg, color: text, minHeight: "100vh", padding: "60px 20px 80px", fontFamily: "system-ui,-apple-system,sans-serif" }}>
      <div style={{ maxWidth: 860, margin: "0 auto" }}>

        {/* ── Hero ── */}
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(232,184,75,0.1)", border: "1px solid rgba(232,184,75,0.25)", borderRadius: 99, padding: "5px 14px", marginBottom: 18, fontSize: 12, color: accent, fontWeight: 700 }}>
            🇱🇸 Proudly Developed in Lesotho
          </div>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 48px)", fontWeight: 900, letterSpacing: "-0.03em", marginBottom: 6, color: text }}>
            Bokamoso <span style={{ color: accent }}>LottoVision</span>
          </h1>
          <div style={{ fontSize: 16, color: accent, fontWeight: 600, marginBottom: 16 }}>
            {APP_EDITION} · v{APP_VERSION}
          </div>
          <p style={{ fontSize: 16, color: textDim, lineHeight: 1.75, maxWidth: 600, margin: "0 auto" }}>
            A professional lottery data intelligence platform built in the Kingdom of Lesotho.
            Statistical analysis tools for informed, responsible number selection.
          </p>
        </div>

        {/* ── Bokamoso Hub Banner ── */}
        <div style={{ background: surface, border: `1px solid ${border}`, borderRadius: 16, padding: "24px 28px", marginBottom: 56, display: "flex", gap: 20, alignItems: "flex-start", flexWrap: "wrap" }}>
          <div style={{ fontSize: 44, flexShrink: 0 }}>🇱🇸</div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: accent, letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 8 }}>
              {APP_HUB} Initiative
            </div>
            <p style={{ fontSize: 15, color: text, lineHeight: 1.8, margin: "0 0 10px" }}>
              <strong style={{ color: accent }}>Bokamoso</strong> is a Sesotho word meaning <em>the future</em>. It embodies hope, preparation, progress, and the vision of building a better tomorrow.
            </p>
            <p style={{ fontSize: 14, color: textDim, lineHeight: 1.75, margin: "0 0 10px" }}>
              Bokamoso LottoVision is proudly developed in the <strong style={{ color: text }}>Kingdom of Lesotho</strong> as part of the broader <strong style={{ color: text }}>Bokamoso Hub</strong> initiative — demonstrating the potential of Basotho innovation to create world-class digital solutions.
            </p>
            <p style={{ fontSize: 14, color: textDim, lineHeight: 1.75, margin: 0 }}>
              The name reflects our conviction that <em>data, preparation, and informed decision-making</em> are the foundations of a better future — in technology, in business, and in everyday life.
            </p>
          </div>
        </div>

        {/* ── Mission ── */}
        <Section label="Our Purpose" title="Why we built this">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 14 }}>
            <div style={{ background: card, border: `1px solid ${border}`, borderRadius: 12, padding: "18px 18px" }}>
              <div style={{ fontSize: 22, marginBottom: 10 }}>🎯</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: text, marginBottom: 7 }}>The Problem</div>
              <div style={{ fontSize: 13, color: textMuted, lineHeight: 1.65 }}>
                Most lottery analysis tools either make unfounded predictive claims, are too complex for everyday players, or require expensive subscriptions and cloud connections.
              </div>
            </div>
            <div style={{ background: card, border: `1px solid ${border}`, borderRadius: 12, padding: "18px 18px" }}>
              <div style={{ fontSize: 22, marginBottom: 10 }}>💡</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: text, marginBottom: 7 }}>Our Approach</div>
              <div style={{ fontSize: 13, color: textMuted, lineHeight: 1.65 }}>
                Transparent statistical analysis with honest confidence ratings, clear disclaimers, and an Intelligence Engine that works entirely in your browser — no subscriptions, no external APIs.
              </div>
            </div>
            <div style={{ background: card, border: `1px solid ${border}`, borderRadius: 12, padding: "18px 18px" }}>
              <div style={{ fontSize: 22, marginBottom: 10 }}>🌍</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: text, marginBottom: 7 }}>Our Vision</div>
              <div style={{ fontSize: 13, color: textMuted, lineHeight: 1.65 }}>
                To prove that African developers can build world-class analytical tools — and to make those tools freely accessible to everyone, everywhere.
              </div>
            </div>
          </div>
        </Section>

        {/* ── Values ── */}
        <Section label="Our Values" title="What we stand for">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
            {VALUES.map(({ icon, title, color, desc }) => (
              <div key={title} style={{ background: card, border: `1px solid ${border}`, borderLeft: `3px solid ${color}`, borderRadius: 12, padding: "16px 16px" }}>
                <div style={{ fontSize: 22, marginBottom: 8 }}>{icon}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color, marginBottom: 6 }}>{title}</div>
                <div style={{ fontSize: 12, color: textMuted, lineHeight: 1.6 }}>{desc}</div>
              </div>
            ))}
          </div>
        </Section>

        {/* ── Tools ── */}
        <Section label="Feature Set" title={`${TOOLS.length} analysis tools`}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: 8 }}>
            {TOOLS.map(([title, desc]) => (
              <div key={title} style={{ background: card, border: `1px solid ${border}`, borderRadius: 10, padding: "12px 13px" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: accent, marginBottom: 4 }}>{title}</div>
                <div style={{ fontSize: 11, color: textMuted, lineHeight: 1.55 }}>{desc}</div>
              </div>
            ))}
          </div>
        </Section>

        {/* ── Version history ── */}
        <Section label="Changelog" title="Version history">
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {VERSION_HISTORY.map(({ version, label, date, status, changes }) => (
              <div key={version} style={{ background: card, border: `1px solid ${status === "current" ? "rgba(232,184,75,0.35)" : border}`, borderRadius: 14, padding: "20px 22px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 16, fontWeight: 800, color: text }}>v{version}</span>
                  <span style={{ fontSize: 12, padding: "3px 10px", borderRadius: 99, background: status === "current" ? "rgba(232,184,75,0.15)" : "rgba(255,255,255,0.05)", color: status === "current" ? accent : textMuted, fontWeight: 600 }}>
                    {status === "current" ? "Current" : "Previous"}
                  </span>
                  <span style={{ fontSize: 12, color: accent, fontWeight: 600 }}>{label}</span>
                  <span style={{ fontSize: 12, color: textMuted, marginLeft: "auto" }}>{date}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  {changes.map((c) => (
                    <div key={c} style={{ display: "flex", gap: 8, fontSize: 13, color: textDim, alignItems: "flex-start" }}>
                      <span style={{ color: accent, flexShrink: 0, marginTop: 1 }}>•</span>{c}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* ── Responsible use ── */}
        <div style={{ background: "rgba(232,184,75,0.06)", border: "1px solid rgba(232,184,75,0.2)", borderRadius: 14, padding: "20px 22px" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: accent, marginBottom: 8 }}>A Note on Responsible Use</div>
          <p style={{ fontSize: 13, color: textDim, lineHeight: 1.75, margin: 0 }}>
            Bokamoso LottoVision is built for education and entertainment. Lottery draws are independent random events — no statistical tool, pattern analysis, or intelligence engine can predict future outcomes or improve your mathematical probability of winning. We encourage all users to play within their means. If gambling is causing distress, please seek help: <strong style={{ color: text }}>South Africa: 0800 006 008</strong> (National Responsible Gambling Programme, free, 24/7).
          </p>
        </div>

      </div>
    </div>
  );
}
