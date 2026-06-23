import { APP_VERSION } from "../version";

const VERSION_HISTORY = [
  {
    version: APP_VERSION,
    date: "2025",
    status: "current",
    changes: [
      "Renamed to Bokamoso LottoVision",
      "Added professional landing page",
      "Added global navigation header and footer",
      "Added About page and Disclaimer page",
      "Added favicon and app logo",
      "Introduced score-based suggestion strategy",
      "Added subset draw analysis mode",
      "Individual draw delete button in History tab",
    ],
  },
  {
    version: "1.0.0",
    date: "2025",
    status: "previous",
    changes: [
      "Initial release of the Lottery Dashboard",
      "Frequency, Hot & Cold, Pairs, Trends, and Stats tabs",
      "Ball picker grid for manual draw entry",
      "CSV import and export",
      "AI Insights panel powered by Claude",
      "Probability Score Engine (4-signal composite)",
      "Wheel Generator (full, key, abbreviated)",
      "Historical Match Checker",
      "Heatmap and Gap Analysis tabs",
      "Dark and light theme support",
      "6 lottery format presets",
    ],
  },
];

const TEAM_VALUES = [
  { icon: "🎯", title: "Data-First",   desc: "Every feature is grounded in real statistical methods — no pseudo-science, no misleading claims." },
  { icon: "🔒", title: "Transparent",  desc: "We're upfront that lottery draws are random. Our tools illuminate patterns; they don't predict outcomes." },
  { icon: "♿", title: "Accessible",   desc: "Free to use, no account required, works on any device. Analysis shouldn't be gated behind paywalls." },
  { icon: "🤖", title: "AI-Enhanced",  desc: "We use Claude by Anthropic to convert raw statistical data into clear, readable natural-language insights." },
];

export default function AboutPage({ isDark }) {
  const bg       = isDark ? "#0b0d1a"  : "#eef0f8";
  const surface  = isDark ? "#0f1226"  : "#ffffff";
  const text     = isDark ? "#f0f4ff"  : "#1a1d2e";
  const textDim  = isDark ? "#8a9bb8"  : "#475569";
  const textMuted= isDark ? "#6b7694"  : "#64748b";
  const accent   = isDark ? "#e8b84b"  : "#a07200";
  const border   = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";
  const card     = isDark ? "rgba(255,255,255,0.028)" : "#ffffff";

  const Section = ({ label, title, children }) => (
    <div style={{ marginBottom: 64 }}>
      {label && <div style={{ fontSize: 12, fontWeight: 700, color: accent, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>{label}</div>}
      {title && <h2 style={{ fontSize: "clamp(22px, 3.5vw, 32px)", fontWeight: 800, letterSpacing: "-0.02em", color: text, marginBottom: 24 }}>{title}</h2>}
      {children}
    </div>
  );

  return (
    <div style={{ background: bg, color: text, minHeight: "100vh", padding: "60px 20px 80px" }}>
      <div style={{ maxWidth: 860, margin: "0 auto" }}>

        {/* Hero */}
        <div style={{ textAlign: "center", marginBottom: 72 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: accent, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 14 }}>About</div>
          <h1 style={{ fontSize: "clamp(30px, 5vw, 52px)", fontWeight: 900, letterSpacing: "-0.03em", marginBottom: 18 }}>
            Bokamoso <span style={{ color: accent }}>LottoVision</span>
          </h1>
          <p style={{ fontSize: 17, color: textDim, lineHeight: 1.75, maxWidth: 620, margin: "0 auto" }}>
            A free, AI-powered statistical analysis platform for lottery enthusiasts. Built to bring clarity, pattern recognition, and responsible insight to your number-picking process.
          </p>
        </div>

        {/* What Bokamoso means */}
        <Section label="The Name" title='What does "Bokamoso" mean?'>
          <div style={{ background: surface, border: `1px solid ${border}`, borderRadius: 16, padding: "28px 32px", display: "flex", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
            <div style={{ fontSize: 52, flexShrink: 0 }}>🌅</div>
            <div>
              <p style={{ fontSize: 16, color: text, lineHeight: 1.8, marginBottom: 14 }}>
                <strong style={{ color: accent }}>Bokamoso</strong> (boh-kah-MOH-so) is a Setswana word meaning <em>"future"</em> or <em>"tomorrow"</em>. Setswana is one of the official languages of Botswana and is widely spoken across southern Africa, including in South Africa and Lesotho.
              </p>
              <p style={{ fontSize: 15, color: textDim, lineHeight: 1.75 }}>
                We chose this name because lottery players are inherently focused on the future — their next draw, their next pick. Bokamoso LottoVision is about helping you approach that future with clearer, data-informed eyes. Not to predict it, but to understand the patterns behind it.
              </p>
            </div>
          </div>
        </Section>

        {/* Mission */}
        <Section label="Our Purpose" title="Why we built this">
          <p style={{ fontSize: 15, color: textDim, lineHeight: 1.8, marginBottom: 16 }}>
            Most lottery analysis tools either make unfounded predictive claims or are too complex for everyday players. Bokamoso LottoVision takes a different approach: transparent statistical analysis with clear disclaimers, presented in a clean, accessible interface powered by AI.
          </p>
          <p style={{ fontSize: 15, color: textDim, lineHeight: 1.8 }}>
            We believe everyone deserves access to the same quality of analysis tools that serious researchers use — without the jargon, without the fees, and without false promises. The dashboard gives you the raw patterns; you decide what to do with them.
          </p>
        </Section>

        {/* Values */}
        <Section label="Our Values" title="What we stand for">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
            {TEAM_VALUES.map(({ icon, title, desc }) => (
              <div key={title} style={{ background: card, border: `1px solid ${border}`, borderRadius: 12, padding: "20px 18px" }}>
                <div style={{ fontSize: 26, marginBottom: 10 }}>{icon}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: text, marginBottom: 7 }}>{title}</div>
                <div style={{ fontSize: 13, color: textMuted, lineHeight: 1.65 }}>{desc}</div>
              </div>
            ))}
          </div>
        </Section>

        {/* Features summary */}
        <Section label="What's Inside" title="12 analysis tools at a glance">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
            {[
              ["Frequency Analysis","Bar chart of all numbers across your entire draw history."],
              ["Hot & Cold Numbers","Numbers that are on a streak vs those that have gone quiet."],
              ["Pair Heatmap","Which number pairs appear together most often."],
              ["Trend Chart","Track how the top 5 numbers perform over time groups."],
              ["Draw Stats","Sum distribution, odd/even balance, consecutive pairs."],
              ["Heatmap Grid","Visual number grid colored by frequency intensity."],
              ["Gap Analysis","Average and maximum draws between each number's appearances."],
              ["Score Engine","Composite 0–100 score across frequency, recency, gap and pairs."],
              ["AI Insights","Live Claude analysis of all your data in plain language."],
              ["Wheel Generator","Full, key-number and abbreviated pair-covering wheels."],
              ["Historical Matcher","Check any set of numbers against all past draws."],
              ["Subset Analysis","Select specific draws for isolated statistical comparison."],
            ].map(([title, desc]) => (
              <div key={title} style={{ background: card, border: `1px solid ${border}`, borderRadius: 10, padding: "14px 14px" }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: accent, marginBottom: 5 }}>{title}</div>
                <div style={{ fontSize: 12, color: textMuted, lineHeight: 1.55 }}>{desc}</div>
              </div>
            ))}
          </div>
        </Section>

        {/* Version history */}
        <Section label="Changelog" title="Version history">
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {VERSION_HISTORY.map(({ version, date, status, changes }) => (
              <div key={version} style={{ background: card, border: `1px solid ${status === "current" ? "rgba(232,184,75,0.3)" : border}`, borderRadius: 14, padding: "22px 24px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 18, fontWeight: 800, color: text }}>v{version}</span>
                  <span style={{ fontSize: 12, padding: "3px 10px", borderRadius: 99, background: status === "current" ? "rgba(232,184,75,0.15)" : "rgba(255,255,255,0.05)", color: status === "current" ? accent : textMuted, fontWeight: 600 }}>
                    {status === "current" ? "Current" : "Previous"}
                  </span>
                  <span style={{ fontSize: 12, color: textMuted }}>{date}</span>
                </div>
                <ul style={{ paddingLeft: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 6 }}>
                  {changes.map(c => (
                    <li key={c} style={{ display: "flex", gap: 8, fontSize: 13, color: textDim, alignItems: "flex-start" }}>
                      <span style={{ color: accent, flexShrink: 0, marginTop: 1 }}>•</span>{c}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        {/* Disclaimer note */}
        <div style={{ background: "rgba(232,184,75,0.06)", border: "1px solid rgba(232,184,75,0.2)", borderRadius: 14, padding: "22px 24px" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: accent, marginBottom: 8 }}>A Note on Responsible Use</div>
          <p style={{ fontSize: 13, color: textDim, lineHeight: 1.75 }}>
            Bokamoso LottoVision is built for education and entertainment. Lottery draws are random — no tool, strategy, or pattern can predict future results or improve your probability of winning. We encourage all users to play within their means and seek help if gambling becomes a problem.
          </p>
        </div>

      </div>
    </div>
  );
}
