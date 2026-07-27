/**
 * HeadToHeadCard.jsx — Bokamoso LottoVision v1.4.0
 * Displays head-to-head record, recent meetings, and goal trends.
 */
import ProbabilityBar from "./ProbabilityBar";

export default function HeadToHeadCard({ h2h, nameA, nameB, colorA, colorB, t }) {
  if (!h2h) return (
    <div style={{ padding:"20px", textAlign:"center", color:t.textMuted, fontSize:13 }}>
      No head-to-head data available for this fixture.
    </div>
  );

  const trendColor = h2h.goalTrend === "increasing" ? "#4ade80" : h2h.goalTrend === "decreasing" ? "#f87171" : "#e8b84b";

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>

      {/* Win record bar */}
      <ProbabilityBar
        labelA={nameA} labelB={nameB}
        pctA={h2h.winPctA} pctD={h2h.drawPct} pctB={h2h.winPctB}
        colorA={colorA} colorB={colorB} t={t} size="large"
      />

      {/* Stats grid */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(90px,1fr))", gap:8 }}>
        {[
          ["Meetings",      h2h.total,              t.accent],
          [`${nameA} Wins`, h2h.winsA,              colorA],
          ["Draws",         h2h.draws,              "#e8b84b"],
          [`${nameB} Wins`, h2h.winsB,              colorB],
          ["Avg Goals",     h2h.avgTotalGoals,      "#ef4444"],
          ["BTTS %",        `${h2h.bttsPct}%`,      "#c084fc"],
          ["Over 2.5 %",    `${h2h.over25Pct}%`,    "#60a5fa"],
          ["Goal Trend",    h2h.goalTrend,          trendColor],
        ].map(([label, val, color]) => (
          <div key={label} style={{ background:t.surface??t.bg, border:`1px solid ${t.cardBorder}`, borderRadius:8, padding:"9px 11px" }}>
            <div style={{ fontSize:9, color:t.textMuted, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:3 }}>{label}</div>
            <div style={{ fontSize:16, fontWeight:700, color, lineHeight:1, textTransform:"capitalize" }}>{val}</div>
          </div>
        ))}
      </div>

      {/* Average goals per side */}
      <div style={{ display:"flex", gap:10 }}>
        <div style={{ flex:1, background:`${colorA}15`, border:`1px solid ${colorA}30`, borderRadius:9, padding:"10px 13px", textAlign:"center" }}>
          <div style={{ fontSize:11, color:t.textMuted, marginBottom:3 }}>{nameA} avg goals</div>
          <div style={{ fontSize:22, fontWeight:800, color:colorA }}>{h2h.avgGoalsA}</div>
        </div>
        <div style={{ flex:1, background:`${colorB}15`, border:`1px solid ${colorB}30`, borderRadius:9, padding:"10px 13px", textAlign:"center" }}>
          <div style={{ fontSize:11, color:t.textMuted, marginBottom:3 }}>{nameB} avg goals</div>
          <div style={{ fontSize:22, fontWeight:800, color:colorB }}>{h2h.avgGoalsB}</div>
        </div>
      </div>

      {/* Recent five results */}
      {h2h.recentFive?.length > 0 && (
        <div>
          <div style={{ fontSize:11, fontWeight:700, color:t.textMuted, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:8 }}>
            Last {h2h.recentFive.length} meetings
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
            {h2h.recentFive.map((m, i) => {
              const homeIsA = m.homeId === (nameA.toLowerCase().replace(/\s/g,"-"));
              const winner  = m.homeGoals > m.awayGoals ? "home" : m.awayGoals > m.homeGoals ? "away" : "draw";
              return (
                <div key={i} style={{ display:"flex", alignItems:"center", gap:10, padding:"7px 10px", borderRadius:8, background:t.card, border:`1px solid ${t.cardBorder}` }}>
                  <span style={{ fontSize:11, color:t.textMuted, minWidth:88, flexShrink:0 }}>{m.date}</span>
                  <span style={{ flex:1, fontSize:12, color:t.textDim, textAlign:"right", fontWeight: winner==="home"?700:400 }}>
                    {m.homeId.replace(/-/g," ")}
                  </span>
                  <span style={{ fontSize:14, fontWeight:800, color:t.text, minWidth:40, textAlign:"center" }}>{m.score}</span>
                  <span style={{ flex:1, fontSize:12, color:t.textDim, fontWeight: winner==="away"?700:400 }}>
                    {m.awayId.replace(/-/g," ")}
                  </span>
                  <div style={{ width:20, height:20, borderRadius:4, background: winner==="draw"?"#e8b84b30": winner==="home"?`${colorA}40`:`${colorB}40`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:9, fontWeight:700, color: winner==="draw"?"#e8b84b": winner==="home"?colorA:colorB, flexShrink:0 }}>
                    {winner==="draw"?"D":"W"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
