// ─── Animated lottery balls ───────────────────────────────────
import { APP_VERSION } from "../version";

const BALLS = [
  { n: 7,  color: "#e63946", x: "12%",  y: "18%", size: 56, delay: "0s",    dur: "6s"  },
  { n: 19, color: "#e8b84b", x: "82%",  y: "12%", size: 48, delay: "1.2s",  dur: "7s"  },
  { n: 33, color: "#2d9e51", x: "72%",  y: "68%", size: 64, delay: "0.6s",  dur: "8s"  },
  { n: 42, color: "#8e44ad", x: "6%",   y: "72%", size: 44, delay: "2s",    dur: "5.5s"},
  { n: 11, color: "#1d7fc4", x: "88%",  y: "50%", size: 38, delay: "0.3s",  dur: "9s"  },
  { n: 25, color: "#d97b00", x: "50%",  y: "82%", size: 42, delay: "1.8s",  dur: "6.5s"},
  { n: 4,  color: "#e63946", x: "38%",  y: "8%",  size: 34, delay: "0.9s",  dur: "7.5s"},
  { n: 48, color: "#0891b2", x: "60%",  y: "30%", size: 52, delay: "1.5s",  dur: "8.5s"},
];

const FEATURES = [
  { icon: "📊", title: "Frequency Analysis",       color: "#e63946", desc: "See exactly how often every number from 1–49 has appeared across all your draws. Full bar chart, top 10 most and least drawn." },
  { icon: "🌡",  title: "Hot & Cold Numbers",       color: "#d97b00", desc: "Identify which numbers are running hot in recent draws and which ones have gone cold — with an adjustable recency window." },
  { icon: "🔗", title: "Pair & Heatmap Analysis",  color: "#2d9e51", desc: "Discover which number combinations tend to appear together most often, visualised as a ranked list and an interactive heatmap." },
  { icon: "🤖", title: "AI Insights (Claude)",      color: "#8e44ad", desc: "Stream a live natural-language analysis from Claude covering frequency, hot/cold, pairs, gap trends, and probability scores." },
  { icon: "⚡", title: "Probability Score Engine",  color: "#e8b84b", desc: "A composite 0–100 score per number combining four weighted signals: frequency, recency, gap factor, and pair affinity." },
  { icon: "🎡", title: "Wheel Generator",           color: "#1d7fc4", desc: "Generate full wheels, key-number wheels, or abbreviated pair-covering wheels from any custom pool of numbers." },
  { icon: "📈", title: "Gap & Trend Analysis",      color: "#0891b2", desc: "Track how many draws have passed since each number last appeared, and visualise the top 5 numbers' frequency over time." },
  { icon: "🔍", title: "Historical Matcher",        color: "#e63946", desc: "Enter any set of numbers and instantly see which historical draws they would have partially matched, ranked by match count." },
  { icon: "⚽", title: "Football Intelligence",       color: "#4ade80", desc: "Head-to-head records, form analysis, and match probability reports for 120+ teams across 15 competitions including the PSL, Premier League, Bundesliga, Serie A, Ligue 1, and more." },
];

const STEPS = [
  { num: "01", title: "Load Your Data",    desc: "Enter draws manually with the ball picker or text input, paste a CSV, or start straight away with the included sample data." },
  { num: "02", title: "Analyse Patterns",  desc: "Explore 12 tabs of analysis — from frequency charts and hot/cold detection to AI-powered insights and probability scoring." },
  { num: "03", title: "Generate Your Pick",desc: "Use four suggestion strategies (Most Frequent, Overdue, Balanced, Score-Based) to produce an informed set of numbers." },
];

const STATS = [
  { val: "12",   label: "Analysis Tools"  },
  { val: "49+",  label: "Numbers Tracked" },
  { val: "6",    label: "Lottery Formats" },
  { val: "Free", label: "Always"          },
];

export default function LandingPage({ navigate }) {
  const bg       = "#0b0d1a";  // landing is always dark for impact
  const surface  = "#0f1226";
  const accent   = "#e8b84b";
  const text     = "#f0f4ff";
  const textDim  = "#8a9bb8";
  const textMuted= "#6b7694";
  const border   = "rgba(255,255,255,0.07)";

  return (
    <div style={{ background: bg, color: text, minHeight: "100vh" }}>

      {/* ── CSS animations ── */}
      <style>{`
        @keyframes float {
          0%,100% { transform: translateY(0px) rotate(0deg); }
          33%      { transform: translateY(-18px) rotate(5deg); }
          66%      { transform: translateY(-9px) rotate(-3deg); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%,100% { box-shadow: 0 0 0 0 rgba(232,184,75,0.4); }
          50%      { box-shadow: 0 0 0 12px rgba(232,184,75,0); }
        }
        .feature-card:hover {
          transform: translateY(-4px) !important;
          border-color: rgba(232,184,75,0.35) !important;
        }
        .cta-btn:hover { opacity: 0.88; transform: translateY(-1px); }
        .blv-step-connector { display: block; }
        @media (max-width: 639px) { .blv-step-connector { display: none; } }
      `}</style>

      {/* ══ HERO ══ */}
      <section style={{ position: "relative", minHeight: "92vh", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", padding: "80px 20px 60px" }}>

        {/* Background gradient */}
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(232,184,75,0.09) 0%, transparent 70%), radial-gradient(ellipse 50% 40% at 80% 80%, rgba(29,127,196,0.08) 0%, transparent 60%)", pointerEvents: "none" }}/>

        {/* Floating balls */}
        {BALLS.map(b => (
          <div key={b.n} aria-hidden="true" style={{ position: "absolute", left: b.x, top: b.y, width: b.size, height: b.size, borderRadius: "50%", background: b.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: b.size * 0.36, fontWeight: 700, fontFamily: "monospace", color: "#fff", opacity: 0.18, animation: `float ${b.dur} ease-in-out ${b.delay} infinite`, userSelect: "none", pointerEvents: "none" }}>
            {b.n}
          </div>
        ))}

        {/* Hero content */}
        <div style={{ position: "relative", textAlign: "center", maxWidth: 760, animation: "fadeUp 0.8s ease both" }}>

          {/* Badge */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(232,184,75,0.12)", border: "1px solid rgba(232,184,75,0.3)", borderRadius: 99, padding: "6px 16px", marginBottom: 28, fontSize: 13, color: accent }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: accent, display: "inline-block", animation: "pulse 2s ease infinite" }}/>
            🧠 Intelligence Edition · v{APP_VERSION} now live
          </div>

          <h1 style={{ fontSize: "clamp(36px, 7vw, 68px)", fontWeight: 900, lineHeight: 1.08, letterSpacing: "-0.03em", marginBottom: 22 }}>
            Analyse Smarter.<br/>
            <span style={{ color: accent }}>Play Informed.</span>
          </h1>

          <p style={{ fontSize: "clamp(16px, 2.5vw, 20px)", color: textDim, lineHeight: 1.7, maxWidth: 560, margin: "0 auto 36px" }}>
            Bokamoso LottoVision brings professional intelligence analysis to your lottery draws.
            Uncover patterns across <strong style={{ color: text }}>15 analytical tools</strong> — powered by a fully local Intelligence Engine. No internet required.
          </p>

          {/* CTAs */}
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={() => navigate("dashboard")} className="cta-btn"
              style={{ padding: "15px 32px", borderRadius: 10, border: "none", cursor: "pointer", background: accent, color: "#0f1226", fontSize: 16, fontWeight: 800, transition: "all 0.18s", letterSpacing: "-0.01em" }}>
              Launch App →
            </button>
            <button onClick={() => document.getElementById("features").scrollIntoView({ behavior: "smooth" })} className="cta-btn"
              style={{ padding: "15px 28px", borderRadius: 10, border: `1px solid ${border}`, cursor: "pointer", background: "transparent", color: text, fontSize: 16, fontWeight: 500, transition: "all 0.18s" }}>
              See Features ↓
            </button>
          </div>

          {/* Trust note */}
          <p style={{ marginTop: 24, fontSize: 12, color: textMuted }}>
            Free · No account required · Fully local · 🇱🇸 Built in Lesotho
          </p>
        </div>
      </section>

      {/* ══ STATS BAR ══ */}
      <div style={{ background: surface, borderTop: `1px solid ${border}`, borderBottom: `1px solid ${border}`, padding: "24px 20px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 8 }}>
          {STATS.map(({ val, label }) => (
            <div key={label} style={{ textAlign: "center", padding: "10px 8px" }}>
              <div style={{ fontSize: 30, fontWeight: 900, color: accent, lineHeight: 1 }}>{val}</div>
              <div style={{ fontSize: 12, color: textMuted, marginTop: 4, letterSpacing: "0.04em" }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ══ FEATURES ══ */}
      <section id="features" style={{ padding: "80px 20px" }}>
        <div style={{ maxWidth: 1060, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 52 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: accent, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>What's Inside</div>
            <h2 style={{ fontSize: "clamp(26px, 4vw, 40px)", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 14 }}>12 Tools. One Dashboard.</h2>
            <p style={{ fontSize: 16, color: textDim, maxWidth: 540, margin: "0 auto", lineHeight: 1.7 }}>Every analytical angle you need, from raw frequency counts to AI-generated insights.</p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
            {FEATURES.map(({ icon, title, color, desc }) => (
              <div key={title} className="feature-card"
                style={{ background: surface, border: `1px solid ${border}`, borderRadius: 14, padding: "24px 22px", cursor: "pointer", transition: "transform 0.2s, border-color 0.2s" }}
                onClick={() => navigate("dashboard")}>
                <div style={{ fontSize: 28, marginBottom: 12 }}>{icon}</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: text, marginBottom: 8 }}>{title}</div>
                <div style={{ fontSize: 13, color: textMuted, lineHeight: 1.65 }}>{desc}</div>
                <div style={{ marginTop: 14, fontSize: 12, color, fontWeight: 600 }}>Open in Dashboard →</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ HOW IT WORKS ══ */}
      <section style={{ background: surface, padding: "80px 20px", borderTop: `1px solid ${border}`, borderBottom: `1px solid ${border}` }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 52 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: accent, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>Getting Started</div>
            <h2 style={{ fontSize: "clamp(26px, 4vw, 40px)", fontWeight: 800, letterSpacing: "-0.02em" }}>Up and running in 3 steps</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 32 }}>
            {STEPS.map(({ num, title, desc }, i) => (
              <div key={num} style={{ position: "relative" }}>
                {/* Connector line — hidden on mobile via injected CSS class */}
                {i < STEPS.length - 1 && (
                  <div className="blv-step-connector" style={{ position: "absolute", top: 22, left: "calc(50% + 30px)", right: "-50%", height: 1, background: `linear-gradient(to right, ${accent}40, transparent)` }}/>
                )}
                <div style={{ textAlign: "center" }}>
                  <div style={{ width: 48, height: 48, borderRadius: "50%", background: `rgba(232,184,75,0.15)`, border: `2px solid rgba(232,184,75,0.3)`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 15, fontWeight: 800, color: accent }}>
                    {num}
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: text, marginBottom: 10 }}>{title}</div>
                  <div style={{ fontSize: 13, color: textMuted, lineHeight: 1.7 }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ DISCLAIMER BANNER ══ */}
      <section style={{ padding: "40px 20px", background: "rgba(232,184,75,0.05)", borderBottom: `1px solid rgba(232,184,75,0.15)` }}>
        <div style={{ maxWidth: 820, margin: "0 auto", display: "flex", gap: 16, alignItems: "flex-start" }}>
          <span style={{ fontSize: 28, flexShrink: 0, marginTop: 2 }}>⚠️</span>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: accent, marginBottom: 6 }}>Important Notice — Statistical Tool Only</div>
            <p style={{ fontSize: 13, color: textMuted, lineHeight: 1.7 }}>
              Bokamoso LottoVision is a <strong style={{ color: text }}>statistical analysis tool</strong> designed for educational and entertainment purposes. Lottery draws are independent random events — no past result has any influence over future draws. No analysis, pattern, or strategy produced by this app can improve your probability of winning. Please gamble responsibly and within your means. If you or someone you know has a gambling problem, seek help from a qualified support service.
            </p>
            <button onClick={() => navigate("disclaimer")} style={{ marginTop: 10, background: "none", border: "none", cursor: "pointer", color: accent, fontSize: 13, fontWeight: 600, padding: 0 }}>
              Read full disclaimer →
            </button>
          </div>
        </div>
      </section>

      {/* ══ FINAL CTA ══ */}
      <section style={{ padding: "80px 20px", textAlign: "center" }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <h2 style={{ fontSize: "clamp(24px, 4vw, 38px)", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 16 }}>
            Ready to analyse your numbers?
          </h2>
          <p style={{ fontSize: 16, color: textDim, marginBottom: 32, lineHeight: 1.6 }}>
            Load your draws, explore the patterns, and generate your next pick — completely free.
          </p>
          <button onClick={() => navigate("dashboard")} className="cta-btn"
            style={{ padding: "16px 36px", borderRadius: 10, border: "none", cursor: "pointer", background: accent, color: "#0f1226", fontSize: 17, fontWeight: 800, transition: "all 0.18s", letterSpacing: "-0.01em" }}>
            Launch Bokamoso LottoVision →
          </button>
        </div>
      </section>

    </div>
  );
}
