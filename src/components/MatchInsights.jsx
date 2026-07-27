/**
 * MatchInsights.jsx — Bokamoso LottoVision v1.4.0
 * Scoreline probability grid, xG visual, and market tiles.
 */
import { marketLabel } from "../utils/football/bettingMarkets";

function XGBar({ xG_A, xG_B, nameA, nameB, colorA, colorB, t }) {
  const maxXG = Math.max(xG_A, xG_B, 0.5);
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
      <div style={{ fontSize:11, fontWeight:700, color:t.textMuted, textTransform:"uppercase", letterSpacing:"0.07em" }}>Expected Goals (xG)</div>
      {[[nameA, xG_A, colorA], [nameB, xG_B, colorB]].map(([name, xg, color]) => (
        <div key={name} style={{ display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ fontSize:12, color, fontWeight:600, minWidth:120, flexShrink:0 }}>{name}</span>
          <div style={{ flex:1, height:10, background:t.trackBg, borderRadius:5, overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${(xg/maxXG)*100}%`, background:color, borderRadius:5, transition:"width 0.5s ease" }}/>
          </div>
          <span style={{ fontSize:15, fontWeight:800, color, minWidth:36, textAlign:"right" }}>{xg}</span>
        </div>
      ))}
      <div style={{ fontSize:11, color:t.textMuted, textAlign:"center" }}>
        Total xG: <strong style={{ color:t.accent }}>{+(xG_A + xG_B).toFixed(2)}</strong>
      </div>
    </div>
  );
}

function ScorelineGrid({ scorelines, t }) {
  if (!scorelines?.length) return null;
  const max = scorelines[0]?.prob ?? 1;
  return (
    <div>
      <div style={{ fontSize:11, fontWeight:700, color:t.textMuted, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:8 }}>Most Likely Scorelines</div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(82px,1fr))", gap:6 }}>
        {scorelines.slice(0, 9).map(({ score, prob }, i) => {
          const intensity = prob / max;
          return (
            <div key={score} style={{ padding:"10px 8px", borderRadius:9, textAlign:"center",
              background: i === 0 ? t.accentBg : `rgba(232,184,75,${intensity * 0.12})`,
              border:`1px solid ${i===0 ? t.accentBorder : `rgba(232,184,75,${intensity*0.3})`}` }}>
              <div style={{ fontSize:16, fontWeight:800, color:i===0?t.accent:t.text, letterSpacing:"0.04em" }}>{score}</div>
              <div style={{ fontSize:11, color:t.textMuted, marginTop:2 }}>{prob}%</div>
              {i===0 && <div style={{ fontSize:9, color:t.accent, marginTop:2, fontWeight:700 }}>Most likely</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MarketTile({ label, pct, t }) {
  const { label: strength, color } = marketLabel(pct);
  return (
    <div style={{ background:t.card, border:`1px solid ${t.cardBorder}`, borderRadius:10, padding:"12px 10px", textAlign:"center" }}>
      <div style={{ fontSize:9, color:t.textMuted, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:5 }}>{label}</div>
      <div style={{ fontSize:22, fontWeight:800, color, lineHeight:1 }}>{pct}%</div>
      <div style={{ fontSize:10, color, marginTop:3, fontWeight:600 }}>{strength}</div>
    </div>
  );
}

export default function MatchInsights({ scorePrediction, markets, nameA, nameB, colorA, colorB, t }) {
  if (!markets) return null;
  const { xG_A, xG_B, topScorelines } = scorePrediction ?? {};

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:18 }}>

      {/* xG visual */}
      {xG_A != null && xG_B != null && (
        <XGBar xG_A={xG_A} xG_B={xG_B} nameA={nameA} nameB={nameB} colorA={colorA} colorB={colorB} t={t}/>
      )}

      {/* Scoreline grid */}
      {topScorelines?.length > 0 && <ScorelineGrid scorelines={topScorelines} t={t}/>}

      {/* Market tiles */}
      <div>
        <div style={{ fontSize:11, fontWeight:700, color:t.textMuted, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:8 }}>
          Statistical Markets
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(100px,1fr))", gap:7 }}>
          <MarketTile label="BTTS Yes"       pct={markets.btts}        t={t}/>
          <MarketTile label="Over 2.5"       pct={markets.over25}      t={t}/>
          <MarketTile label="Under 2.5"      pct={markets.under25}     t={t}/>
          <MarketTile label="Over 1.5"       pct={markets.over15}      t={t}/>
          <MarketTile label="Over 3.5"       pct={markets.over35}      t={t}/>
          <MarketTile label={`${nameA} CS`}  pct={markets.cleanSheetA} t={t}/>
          <MarketTile label={`${nameB} CS`}  pct={markets.cleanSheetB} t={t}/>
          <MarketTile label="BTTS No"        pct={markets.notBtts}     t={t}/>
        </div>
        <div style={{ marginTop:8, fontSize:11, color:t.textMuted, fontStyle:"italic" }}>
          CS = Clean Sheet. All figures are statistical estimates for entertainment only — not betting advice.
        </div>
      </div>

      {/* Implied decimal odds */}
      <div style={{ display:"flex", gap:8 }}>
        <div style={{ fontSize:11, color:t.textMuted, alignSelf:"center" }}>Implied odds:</div>
        {markets.htft && [
          [nameA, markets.htft.home], ["Draw", markets.htft.draw], [nameB, markets.htft.away]
        ].map(([label, pct]) => (
          <div key={label} style={{ flex:1, padding:"7px 10px", borderRadius:8, background:t.card, border:`1px solid ${t.cardBorder}`, textAlign:"center" }}>
            <div style={{ fontSize:10, color:t.textMuted, marginBottom:2 }}>{label}</div>
            <div style={{ fontSize:14, fontWeight:700, color:t.textDim }}>{(100/Math.max(pct,1)).toFixed(2)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
