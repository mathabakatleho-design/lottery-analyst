import { APP_VERSION } from "../version";

const SECTIONS = [
  {
    title: "1. Nature of This Tool",
    content: `Bokamoso LottoVision is a statistical analysis application designed purely for educational and entertainment purposes. It analyses historical lottery draw data and presents frequency, pattern, and probability-related information to users.

This tool does not predict lottery outcomes. It does not guarantee winnings. It does not improve your mathematical probability of winning any lottery draw.`,
  },
  {
    title: "2. Randomness of Lottery Draws",
    content: `All legitimate lottery draws are conducted using certified random processes (physical ball machines or cryptographically secure random number generators). Each draw is a statistically independent event.

This means: the outcome of any past draw has zero influence on any future draw. Numbers that have appeared frequently in the past are not "due" to appear again, and numbers that haven't appeared recently are not "overdue." The concept of a number being "hot" or "cold" is a statistical observation of historical data only — it carries no predictive value.`,
  },
  {
    title: "3. Statistical Observations vs. Predictions",
    content: `The frequency counts, hot/cold classifications, probability scores, gap analysis, and AI insights produced by this application are observations of historical data only. They describe what has happened in the past.

No pattern, score, or AI-generated recommendation produced by Bokamoso LottoVision constitutes a prediction of future lottery results. Users who interpret any output of this tool as a prediction do so entirely at their own risk.`,
  },
  {
    title: "4. AI-Generated Content",
    content: `The AI Insights feature uses the Claude language model (Anthropic) to generate natural-language summaries of your lottery data. These summaries are AI-generated text based on statistical inputs.

AI-generated insights are subject to errors, hallucinations, and misinterpretations. They should not be relied upon for financial decisions. Anthropic and Bokamoso LottoVision accept no responsibility for decisions made based on AI-generated content within this application.`,
  },
  {
    title: "5. Responsible Gambling",
    content: `Gambling can be an enjoyable recreational activity when approached responsibly. However, it carries financial risk and can become problematic for some individuals.

We strongly encourage all users to:
• Only spend money they can afford to lose
• Set a personal budget and stick to it
• Never chase losses
• Take regular breaks from gambling activities
• Seek help immediately if gambling is causing financial, emotional, or relationship difficulties`,
  },
  {
    title: "6. Support Resources",
    content: `If you or someone you know is experiencing gambling-related difficulties, please reach out to a qualified support organisation:

• National Responsible Gambling Programme (South Africa): 0800 006 008
• Gambling Therapy (International): www.gamblingtherapy.org
• Gamblers Anonymous: www.gamblersanonymous.org
• BeGambleAware (UK): www.begambleaware.org

These services are confidential and many are available 24 hours a day.`,
  },
  {
    title: "7. No Financial Advice",
    content: `Nothing within Bokamoso LottoVision constitutes financial advice. The developers, operators, and contributors to this application are not licensed financial advisors and make no representations regarding the financial suitability of lottery participation for any individual.`,
  },
  {
    title: "8. Accuracy of Data",
    content: `Bokamoso LottoVision analyses data that users input themselves. The accuracy and completeness of any analysis depends entirely on the accuracy of the data provided. We make no warranty that analysis results are free from errors.

Results should be independently verified before acting upon them for any purpose.`,
  },
  {
    title: "9. Limitation of Liability",
    content: `To the fullest extent permitted by applicable law, the developers and operators of Bokamoso LottoVision shall not be liable for any direct, indirect, incidental, special, or consequential damages arising from use of this application, including but not limited to financial losses resulting from lottery participation influenced by this tool.`,
  },
  {
    title: "10. Acceptance",
    content: `By using Bokamoso LottoVision, you acknowledge that you have read, understood, and agreed to this disclaimer in full. If you do not agree with any part of this disclaimer, please discontinue use of the application immediately.`,
  },
];

export default function DisclaimerPage({ isDark }) {
  const bg        = isDark ? "#0b0d1a"  : "#eef0f8";
  const surface   = isDark ? "#0f1226"  : "#ffffff";
  const text      = isDark ? "#f0f4ff"  : "#1a1d2e";
  const textDim   = isDark ? "#8a9bb8"  : "#475569";
  const textMuted = isDark ? "#6b7694"  : "#64748b";
  const accent    = isDark ? "#e8b84b"  : "#a07200";
  const border    = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";

  return (
    <div style={{ background: bg, color: text, minHeight: "100vh", padding: "60px 20px 80px" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: accent, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>Legal</div>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 46px)", fontWeight: 900, letterSpacing: "-0.03em", marginBottom: 16 }}>
            Disclaimer
          </h1>
          <p style={{ fontSize: 15, color: textMuted, lineHeight: 1.7, maxWidth: 560, margin: "0 auto" }}>
            Please read this disclaimer carefully before using Bokamoso LottoVision. By using this application you agree to the terms set out below.
          </p>
          <div style={{ marginTop: 16, fontSize: 12, color: textMuted }}>Last updated: 2025 · Version {APP_VERSION}</div>
        </div>

        {/* Warning banner */}
        <div style={{ background: "rgba(232,184,75,0.08)", border: "1px solid rgba(232,184,75,0.25)", borderRadius: 14, padding: "20px 24px", marginBottom: 40, display: "flex", gap: 14, alignItems: "flex-start" }}>
          <span style={{ fontSize: 26, flexShrink: 0 }}>⚠️</span>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: accent, marginBottom: 6 }}>Key Point — Read This First</div>
            <p style={{ fontSize: 13, color: textDim, lineHeight: 1.75 }}>
              Bokamoso LottoVision <strong style={{ color: text }}>cannot predict lottery results</strong>. Lottery draws are random events. No statistical pattern, AI insight, or scoring system can increase your probability of winning. This tool is for educational and entertainment use only. <strong style={{ color: text }}>Please play responsibly.</strong>
            </p>
          </div>
        </div>

        {/* Sections */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {SECTIONS.map(({ title, content }) => (
            <div key={title} style={{ background: surface, border: `1px solid ${border}`, borderRadius: 12, padding: "22px 24px" }}>
              <h2 style={{ fontSize: 15, fontWeight: 700, color: accent, marginBottom: 12, letterSpacing: "-0.01em" }}>{title}</h2>
              <div style={{ fontSize: 14, color: textDim, lineHeight: 1.8, whiteSpace: "pre-line" }}>{content}</div>
            </div>
          ))}
        </div>

        {/* Support box */}
        <div style={{ marginTop: 32, background: "rgba(96,165,250,0.06)", border: "1px solid rgba(96,165,250,0.18)", borderRadius: 14, padding: "22px 24px" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#60a5fa", marginBottom: 8 }}>🆘 Need Help with Gambling?</div>
          <p style={{ fontSize: 13, color: textMuted, lineHeight: 1.75 }}>
            South Africa: <strong style={{ color: text }}>0800 006 008</strong> (National Responsible Gambling Programme, free, 24/7)<br/>
            International: <a href="https://www.gamblingtherapy.org" target="_blank" rel="noopener noreferrer" style={{ color: "#60a5fa", textDecoration: "none" }}>www.gamblingtherapy.org</a><br/>
            Gamblers Anonymous: <a href="https://www.gamblersanonymous.org" target="_blank" rel="noopener noreferrer" style={{ color: "#60a5fa", textDecoration: "none" }}>www.gamblersanonymous.org</a>
          </p>
        </div>

      </div>
    </div>
  );
}
