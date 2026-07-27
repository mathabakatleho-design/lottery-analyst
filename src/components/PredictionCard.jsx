/**
 * PredictionCard.jsx — Bokamoso LottoVision v1.4.0
 * Compact summary card shown after report generation.
 * Displays the key verdict at a glance.
 */
export default function PredictionCard({ outcomes, scorePrediction, markets, recommendation, meta, t }) {
  if (!outcomes) return null;
  const { teamA, teamB, colorA, colorB } = meta;

  const OutcomeBlock = ({ label, pct, color, highlight }) => (
    <div style={{ flex:1, padding:"12px 10px", borderRadius:10, textAlign:"center",
      background: highlight ? `${color}18` : t.card,
      border:`1px solid ${highlight ? `${color}45` : t.cardBorder}`,
      transform: highlight ? "scale(1.04)" : "scale(1)", transition:"transform 0.2s" }}>
      <div style={{ fontSize:11, color:t.textMuted, marginBottom:4 }}>{label}</div>
      <div style={{ fontSize:24, fontWeight:900, color, lineHeight:1 }}>{pct}%</div>
      {highlight && <div style={{ fontSize:10, color, fontWeight:700, marginTop:3 }}>Most likely</div>}
    </div>
  );

  const mostLikely = outcomes.mostLikely;

  return (
    <div style={{ background:t.accentBg, border:`1px solid ${t.accentBorder}`, borderRadius:14, padding:"18px 20px" }}>
      <div style={{ fontSize:11, fontWeight:700, color:t.accent, letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:12 }}>
        Prediction Summary
      </div>

      {/* Three-way outcome blocks */}
      <div style={{ display:"flex", gap:8, marginBottom:14 }}>
        <OutcomeBlock label={`${teamA} Win`} pct={outcomes.homeWin} color={colorA} highlight={mostLikely==="Home Win"} />
        <OutcomeBlock label="Draw"           pct={outcomes.draw}    color="#e8b84b" highlight={mostLikely==="Draw"} />
        <OutcomeBlock label={`${teamB} Win`} pct={outcomes.awayWin} color={colorB} highlight={mostLikely==="Away Win"} />
      </div>

      {/* Scoreline + xG row */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:12 }}>
        <div style={{ padding:"9px 10px", borderRadius:9, background:t.card, border:`1px solid ${t.cardBorder}`, textAlign:"center" }}>
          <div style={{ fontSize:10, color:t.textMuted, marginBottom:3 }}>Predicted Score</div>
          <div style={{ fontSize:18, fontWeight:800, color:t.text }}>{scorePrediction?.score ?? "?"}</div>
          <div style={{ fontSize:10, color:t.textMuted }}>{scorePrediction?.prob ?? 0}% likely</div>
        </div>
        <div style={{ padding:"9px 10px", borderRadius:9, background:t.card, border:`1px solid ${t.cardBorder}`, textAlign:"center" }}>
          <div style={{ fontSize:10, color:t.textMuted, marginBottom:3 }}>Total xG</div>
          <div style={{ fontSize:18, fontWeight:800, color:"#ef4444" }}>{markets?.totalXG ?? "—"}</div>
          <div style={{ fontSize:10, color:t.textMuted }}>{markets?.totalGoalsLine ?? ""}</div>
        </div>
        <div style={{ padding:"9px 10px", borderRadius:9, background:t.card, border:`1px solid ${t.cardBorder}`, textAlign:"center" }}>
          <div style={{ fontSize:10, color:t.textMuted, marginBottom:3 }}>BTTS</div>
          <div style={{ fontSize:18, fontWeight:800, color:"#c084fc" }}>{markets?.btts ?? "—"}%</div>
          <div style={{ fontSize:10, color:t.textMuted }}>probability</div>
        </div>
      </div>

      {/* Verdict */}
      {recommendation && (
        <div style={{ padding:"10px 13px", borderRadius:9, background:"rgba(74,222,128,0.08)", border:"1px solid rgba(74,222,128,0.2)" }}>
          <span style={{ fontSize:13, fontWeight:700, color:"#4ade80" }}>Verdict: </span>
          <span style={{ fontSize:13, color:t.textDim }}>{recommendation.primary}</span>
        </div>
      )}
    </div>
  );
}
