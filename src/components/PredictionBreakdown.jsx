/**
 * PredictionBreakdown.jsx — Bokamoso LottoVision v1.4.0
 * Shows the three probability signals (ELO, Form, H2H),
 * the power index, and the final strategy recommendation.
 */
import ProbabilityBar from "./ProbabilityBar";

function SignalRow({ label, weight, signals, nameA, nameB, colorA, colorB, t }) {
  if (!signals) return null;
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:5 }}>
        <span style={{ fontSize:12, fontWeight:600, color:t.textDim }}>{label}</span>
        <span style={{ fontSize:11, color:t.textMuted, background:t.accentBg, border:`1px solid ${t.accentBorder}`, borderRadius:99, padding:"1px 8px" }}>{weight}% weight</span>
      </div>
      <ProbabilityBar
        labelA={nameA} labelB={nameB}
        pctA={signals.homeWin} pctD={signals.draw} pctB={signals.awayWin}
        colorA={colorA} colorB={colorB} t={t} size="small"
      />
    </div>
  );
}

function PowerMeter({ powerIndex, nameA, nameB, colorA, colorB, t }) {
  const { composite, favours } = powerIndex ?? { composite:0, favours:"even" };
  const pct = Math.min(100, Math.max(0, (composite + 50)));  // map -50→+50 to 0→100
  const color = favours==="A" ? colorA : favours==="B" ? colorB : "#e8b84b";
  const label = favours==="A" ? `${nameA} advantage` : favours==="B" ? `${nameB} advantage` : "Evenly matched";

  return (
    <div style={{ padding:"12px 14px", borderRadius:9, background:t.surface??t.bg, border:`1px solid ${t.cardBorder}` }}>
      <div style={{ fontSize:11, fontWeight:700, color:t.textMuted, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:8 }}>
        Power Index
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
        <span style={{ fontSize:11, color:colorA, fontWeight:600, minWidth:80 }}>{nameA}</span>
        <div style={{ flex:1, height:10, background:t.trackBg, borderRadius:5, position:"relative", overflow:"hidden" }}>
          <div style={{ position:"absolute", top:0, left:0, width:`${pct}%`, height:"100%", background:color, borderRadius:5, transition:"width 0.5s" }}/>
          <div style={{ position:"absolute", top:0, left:"50%", width:1, height:"100%", background:t.cardBorder }}/>
        </div>
        <span style={{ fontSize:11, color:colorB, fontWeight:600, minWidth:80, textAlign:"right" }}>{nameB}</span>
      </div>
      <div style={{ textAlign:"center", fontSize:12, color, fontWeight:700, marginTop:5 }}>
        {label} {Math.abs(composite) > 0.5 ? `(${composite > 0 ? "+" : ""}${composite})` : ""}
      </div>
    </div>
  );
}

export default function PredictionBreakdown({ outcomes, signals, powerIndex, recommendation, nameA, nameB, colorA, colorB, t }) {
  if (!outcomes) return null;

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

      {/* Final combined outcome */}
      <div>
        <div style={{ fontSize:12, fontWeight:700, color:t.textMuted, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:8 }}>
          Combined Outcome Probability
        </div>
        <ProbabilityBar
          labelA={nameA} labelB={nameB}
          pctA={outcomes.homeWin} pctD={outcomes.draw} pctB={outcomes.awayWin}
          colorA={colorA} colorB={colorB} t={t} size="large"
        />
        <div style={{ marginTop:8, padding:"9px 12px", borderRadius:8, background:t.accentBg, border:`1px solid ${t.accentBorder}`, display:"inline-block" }}>
          <span style={{ fontSize:13, fontWeight:700, color:t.accent }}>Most likely: </span>
          <span style={{ fontSize:13, color:t.textDim }}>{outcomes.mostLikely} · {outcomes.mostLikelyPct}%</span>
        </div>
      </div>

      {/* Signal breakdown */}
      {signals && (
        <div style={{ padding:"14px 16px", borderRadius:10, background:t.card, border:`1px solid ${t.cardBorder}` }}>
          <div style={{ fontSize:12, fontWeight:700, color:t.textMuted, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:12 }}>
            Signal Breakdown
          </div>
          <SignalRow label="ELO Ratings" weight={45} signals={signals.elo}  nameA={nameA} nameB={nameB} colorA={colorA} colorB={colorB} t={t}/>
          <SignalRow label="Recent Form"  weight={30} signals={signals.form} nameA={nameA} nameB={nameB} colorA={colorA} colorB={colorB} t={t}/>
          <SignalRow label="H2H Record"   weight={25} signals={signals.h2h}  nameA={nameA} nameB={nameB} colorA={colorA} colorB={colorB} t={t}/>
        </div>
      )}

      {/* Power index */}
      {powerIndex && (
        <PowerMeter powerIndex={powerIndex} nameA={nameA} nameB={nameB} colorA={colorA} colorB={colorB} t={t}/>
      )}

      {/* Recommendation */}
      {recommendation && (
        <div style={{ background:"rgba(74,222,128,0.07)", border:"1px solid rgba(74,222,128,0.22)", borderRadius:12, padding:"16px 18px" }}>
          <div style={{ fontSize:13, fontWeight:700, color:"#4ade80", marginBottom:8 }}>
            💡 {recommendation.primary}
          </div>
          <p style={{ margin:"0 0 12px", fontSize:13, color:t.textDim, lineHeight:1.7 }}>
            {recommendation.primaryReason}
          </p>
          {recommendation.marketTips?.length > 0 && (
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              <div style={{ fontSize:11, fontWeight:700, color:t.textMuted, textTransform:"uppercase", letterSpacing:"0.06em" }}>Market insights</div>
              {recommendation.marketTips.map((tip, i) => (
                <div key={i} style={{ display:"flex", gap:10, alignItems:"flex-start", padding:"8px 11px", borderRadius:8, background:t.card, border:`1px solid ${t.cardBorder}` }}>
                  <div style={{ minWidth:100, flexShrink:0 }}>
                    <div style={{ fontSize:12, fontWeight:700, color:t.accent }}>{tip.market}</div>
                    <div style={{ fontSize:13, fontWeight:800, color:"#4ade80" }}>{tip.pct}%</div>
                  </div>
                  <p style={{ margin:0, fontSize:12, color:t.textMuted, lineHeight:1.6 }}>{tip.reason}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
