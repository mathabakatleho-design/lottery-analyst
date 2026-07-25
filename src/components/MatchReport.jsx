/**
 * MatchReport.jsx — Bokamoso LottoVision v1.3.0
 * Renders the structured output of footballEngine.generateMatchReport()
 */
import { useState } from "react";

// ── Form badge ────────────────────────────────────────────────
function FormBadge({ result }) {
  const colors = { W: ["#4ade80","#052e16"], D: ["#e8b84b","#1a1200"], L: ["#f87171","#2d0a0a"] };
  const [bg, fg] = colors[result] ?? ["#6b7280","#fff"];
  return (
    <span style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", width:24, height:24, borderRadius:6, background:bg, color:fg, fontSize:11, fontWeight:800, fontFamily:"monospace" }}>
      {result}
    </span>
  );
}

// ── Probability bar ───────────────────────────────────────────
function ProbBar({ labelLeft, labelRight, pctLeft, pctDraw, pctRight, colorLeft, colorRight, t }) {
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5, fontSize:12, color:t.textMuted }}>
        <span style={{ color:colorLeft, fontWeight:700 }}>{labelLeft}</span>
        <span style={{ color:t.textMuted }}>Draw</span>
        <span style={{ color:colorRight, fontWeight:700 }}>{labelRight}</span>
      </div>
      <div style={{ display:"flex", height:18, borderRadius:9, overflow:"hidden", gap:2 }}>
        <div style={{ width:`${pctLeft}%`,  background:colorLeft,   display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, color:"#fff", minWidth:28, borderRadius:"9px 0 0 9px" }}>{pctLeft}%</div>
        <div style={{ width:`${pctDraw}%`,  background: t.accentBg ?? "rgba(232,184,75,0.4)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, color:t.accent ?? "#e8b84b" }}>{pctDraw}%</div>
        <div style={{ width:`${pctRight}%`, background:colorRight,  display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, color:"#fff", minWidth:28, borderRadius:"0 9px 9px 0" }}>{pctRight}%</div>
      </div>
    </div>
  );
}

// ── Market pill ───────────────────────────────────────────────
function MarketPill({ label, pct, t }) {
  const strength = pct >= 65 ? "#4ade80" : pct >= 50 ? "#e8b84b" : "#8a9bb8";
  return (
    <div style={{ background: t.card, border:`1px solid ${t.cardBorder}`, borderRadius:10, padding:"12px 14px", textAlign:"center" }}>
      <div style={{ fontSize:10, color:t.textMuted, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:5 }}>{label}</div>
      <div style={{ fontSize:22, fontWeight:800, color:strength, lineHeight:1 }}>{pct}%</div>
    </div>
  );
}

// ── Stat compare row ──────────────────────────────────────────
function StatCompare({ label, valA, valB, higherIsBetter = true, t, colorA, colorB }) {
  const better = higherIsBetter ? (valA > valB ? "A" : valB > valA ? "B" : null) : (valA < valB ? "A" : valB < valA ? "B" : null);
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 0", borderBottom:`1px solid ${t.cardBorder}` }}>
      <span style={{ minWidth:40, textAlign:"right", fontSize:14, fontWeight:700, color: better==="A" ? colorA : t.textDim }}>{valA}</span>
      <span style={{ flex:1, textAlign:"center", fontSize:11, color:t.textMuted }}>{label}</span>
      <span style={{ minWidth:40, textAlign:"left",  fontSize:14, fontWeight:700, color: better==="B" ? colorB : t.textDim }}>{valB}</span>
    </div>
  );
}

// ── Section card ──────────────────────────────────────────────
function Card({ icon, title, accentColor, children, t, collapsed=false }) {
  const [open, setOpen] = useState(!collapsed);
  return (
    <div style={{ background:t.card, border:`1px solid ${accentColor ? `${accentColor}28`:t.cardBorder}`, borderLeft:`3px solid ${accentColor||t.accent}`, borderRadius:12, overflow:"hidden" }}>
      <button onClick={()=>setOpen(v=>!v)} style={{ width:"100%", display:"flex", alignItems:"center", gap:10, padding:"13px 18px", background:"none", border:"none", cursor:"pointer", textAlign:"left" }}>
        <span style={{ fontSize:18, flexShrink:0 }}>{icon}</span>
        <span style={{ flex:1, fontSize:14, fontWeight:700, color:t.text }}>{title}</span>
        <span style={{ fontSize:12, color:t.textMuted, transform:open?"rotate(180deg)":"none", transition:"transform 0.2s" }}>▾</span>
      </button>
      {open && (
        <div style={{ padding:"0 18px 16px", borderTop:`1px solid ${t.cardBorder}` }}>
          <div style={{ height:14 }}/>
          {children}
        </div>
      )}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────
export default function MatchReport({ report, t }) {
  if (!report) return null;
  const { meta, confidence, executiveSummary, h2hRecord, formA, formB,
          goalsAnalysis, homeAway, outcomes, markets,
          recommendation, rationale, responsibleNotice } = report;

  const cA = meta.colorA || "#e8b84b";
  const cB = meta.colorB || "#60a5fa";

  const formArr = (str) => (str || "").split(" ").filter(Boolean);

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:12 }}>

      {/* ── Header ── */}
      <div style={{ background:t.surface??t.bg, border:`1px solid ${t.accentBorder}`, borderRadius:14, padding:"20px 22px" }}>
        <div style={{ fontSize:11, fontWeight:700, color:t.accent, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:10 }}>
          ⚽ Bokamoso Match Intelligence Report
        </div>

        {/* Team matchup */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, flexWrap:"wrap", marginBottom:16 }}>
          <div style={{ textAlign:"center", flex:1, minWidth:120 }}>
            <div style={{ width:44, height:44, borderRadius:"50%", background:cA, margin:"0 auto 8px", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, fontWeight:900, color:"#fff", fontFamily:"monospace" }}>{meta.shortA}</div>
            <div style={{ fontSize:15, fontWeight:800, color:t.text }}>{meta.teamA}</div>
            <div style={{ fontSize:12, color:t.textMuted }}>{meta.flagA}</div>
          </div>
          <div style={{ textAlign:"center", flexShrink:0 }}>
            <div style={{ fontSize:22, fontWeight:900, color:t.textMuted }}>VS</div>
            <div style={{ fontSize:11, color:t.textMuted, marginTop:4 }}>Generated {meta.generatedAt}</div>
          </div>
          <div style={{ textAlign:"center", flex:1, minWidth:120 }}>
            <div style={{ width:44, height:44, borderRadius:"50%", background:cB, margin:"0 auto 8px", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, fontWeight:900, color:"#fff", fontFamily:"monospace" }}>{meta.shortB}</div>
            <div style={{ fontSize:15, fontWeight:800, color:t.text }}>{meta.teamB}</div>
            <div style={{ fontSize:12, color:t.textMuted }}>{meta.flagB}</div>
          </div>
        </div>

        {/* Confidence */}
        <div style={{ display:"inline-flex", alignItems:"center", gap:10, background:`${confidence.color}15`, border:`1px solid ${confidence.color}35`, borderRadius:9, padding:"9px 14px" }}>
          <div style={{ position:"relative", width:38, height:38, flexShrink:0 }}>
            <svg viewBox="0 0 38 38" width="38" height="38">
              <circle cx="19" cy="19" r="15" fill="none" stroke={t.cardBorder} strokeWidth="3.5"/>
              <circle cx="19" cy="19" r="15" fill="none" stroke={confidence.color} strokeWidth="3.5"
                strokeDasharray={`${(confidence.score/100)*94.2} 94.2`}
                strokeLinecap="round" transform="rotate(-90 19 19)"/>
              <text x="19" y="23" textAnchor="middle" fill={confidence.color} fontSize="10" fontWeight="800" fontFamily="system-ui">{confidence.score}</text>
            </svg>
          </div>
          <div>
            <div style={{ fontSize:13, fontWeight:700, color:confidence.color }}>{confidence.label} Confidence</div>
            <div style={{ fontSize:12, color:t.textMuted, maxWidth:280 }}>{confidence.desc}</div>
          </div>
        </div>
      </div>

      {/* ── Executive Summary ── */}
      <Card icon="📋" title="Executive Summary" accentColor={t.accent} t={t}>
        <p style={{ margin:0, fontSize:14, color:t.textDim, lineHeight:1.8 }}
          dangerouslySetInnerHTML={{ __html: executiveSummary }} />
      </Card>

      {/* ── Outcome Probabilities ── */}
      <Card icon="🎯" title="Match Outcome Probabilities" accentColor="#4ade80" t={t}>
        <ProbBar labelLeft={meta.teamA} labelRight={meta.teamB}
          pctLeft={outcomes.homeWin} pctDraw={outcomes.draw} pctRight={outcomes.awayWin}
          colorLeft={cA} colorRight={cB} t={t} />
        <div style={{ marginTop:12, padding:"10px 13px", borderRadius:8, background:`${t.accentBg}`, border:`1px solid ${t.accentBorder}` }}>
          <span style={{ fontSize:13, fontWeight:700, color:t.accent }}>Most likely: </span>
          <span style={{ fontSize:13, color:t.textDim }}>{outcomes.mostLikely} · {outcomes.mostLikelyPct}% probability</span>
        </div>
      </Card>

      {/* ── H2H Record ── */}
      <Card icon="🔄" title={`Head-to-Head — ${h2hRecord.total} Matches`} accentColor="#c084fc" t={t}>
        <ProbBar labelLeft={`${meta.teamA} Wins`} labelRight={`${meta.teamB} Wins`}
          pctLeft={h2hRecord.winPctA} pctDraw={h2hRecord.drawPct} pctRight={h2hRecord.winPctB}
          colorLeft={cA} colorRight={cB} t={t} />

        <div style={{ marginTop:14 }}>
          <div style={{ fontSize:11, fontWeight:700, color:t.textMuted, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:7 }}>Recent 5 Meetings</div>
          <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
            {h2hRecord.recentFive.map((m, i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:10, fontSize:13, color:t.textDim, padding:"5px 0", borderBottom:`1px solid ${t.cardBorder}` }}>
                <span style={{ minWidth:90, fontSize:11, color:t.textMuted }}>{m.date}</span>
                <span style={{ flex:1 }}>{m.homeId === meta.teamA?.toLowerCase().replace(/ /g,"-") ? meta.teamA : meta.teamB}</span>
                <span style={{ fontWeight:800, color:t.text, minWidth:36, textAlign:"center" }}>{m.score}</span>
                <span style={{ flex:1, textAlign:"right" }}>{m.awayId === meta.teamA?.toLowerCase().replace(/ /g,"-") ? meta.teamA : meta.teamB}</span>
              </div>
            ))}
          </div>
        </div>

        {h2hRecord.dominantTeam !== "Even" && (
          <div style={{ marginTop:10, fontSize:13, color:t.textMuted }}>
            <span style={{ color:t.accent, fontWeight:700 }}>H2H leader: </span>{h2hRecord.dominantTeam}
          </div>
        )}
      </Card>

      {/* ── Recent Form ── */}
      <Card icon="📈" title="Recent Form (Last 5 Matches)" accentColor="#e8b84b" t={t}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
          {[["A","formA",meta.teamA,cA,formA,formStatsA],[" B","formB",meta.teamB,cB,formB,formStatsB]].map(([side,,name,color,,stats], si) => {
            const fs = si===0 ? formA : formB;
            const st = si===0 ? formA.points : formB.points;
            const formData = si===0 ? { last5:formA.last5??"",...formA } : { last5:formB.last5??"",...formB };
            return (
              <div key={si}>
                <div style={{ fontSize:13, fontWeight:700, color, marginBottom:8 }}>{name}</div>
                <div style={{ display:"flex", gap:4, marginBottom:10 }}>
                  {formArr(formData.last5).map((r,i) => <FormBadge key={i} result={r} />)}
                </div>
                <StatCompare label="Goals For" valA={si===0?formA.goalsFor??0:null} valB={si===1?formB.goalsFor??0:null} t={t} colorA={cA} colorB={cB} higherIsBetter />
              </div>
            );
          })}
        </div>

        {/* Side-by-side form stats */}
        <div style={{ marginTop:12 }}>
          <StatCompare label="Recent Points (last 5)" valA={formA.points??0}    valB={formB.points??0}    t={t} colorA={cA} colorB={cB} higherIsBetter />
          <StatCompare label="Avg Goals For"           valA={formA.goalsFor??0}  valB={formB.goalsFor??0}  t={t} colorA={cA} colorB={cB} higherIsBetter />
          <StatCompare label="Avg Goals Against"       valA={formA.goalsAgainst??0} valB={formB.goalsAgainst??0} t={t} colorA={cA} colorB={cB} higherIsBetter={false} />
          <StatCompare label="Clean Sheets"            valA={formA.cleanSheets??0} valB={formB.cleanSheets??0} t={t} colorA={cA} colorB={cB} higherIsBetter />
        </div>
      </Card>

      {/* ── Goals Analysis ── */}
      <Card icon="⚽" title="Goals Analysis" accentColor="#ef4444" t={t}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(100px,1fr))", gap:8, marginBottom:12 }}>
          {[
            ["Avg Goals/Game", goalsAnalysis.avgTotal, "#ef4444"],
            ["Expected Goals", goalsAnalysis.expectedGoals, "#e8b84b"],
            ["Max in H2H",     goalsAnalysis.maxGoals,  "#4ade80"],
            ["Min in H2H",     goalsAnalysis.minGoals,  "#60a5fa"],
          ].map(([label, val, color]) => (
            <div key={label} style={{ background:t.surface??t.bg, border:`1px solid ${t.cardBorder}`, borderRadius:8, padding:"10px 12px" }}>
              <div style={{ fontSize:10, color:t.textMuted, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:3 }}>{label}</div>
              <div style={{ fontSize:20, fontWeight:800, color, lineHeight:1 }}>{val}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* ── Key Markets ── */}
      <Card icon="📊" title="Key Statistical Markets" accentColor="#60a5fa" t={t}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(110px,1fr))", gap:8, marginBottom:10 }}>
          <MarketPill label="BTTS"       pct={markets.btts}     t={t} />
          <MarketPill label="Over 2.5"   pct={markets.over25}   t={t} />
          <MarketPill label="Under 2.5"  pct={markets.under25}  t={t} />
          <MarketPill label="Over 1.5"   pct={markets.over15}   t={t} />
          <MarketPill label={`${meta.teamA} Clean Sheet`} pct={markets.cleanSheetA} t={t} />
          <MarketPill label={`${meta.teamB} Clean Sheet`} pct={markets.cleanSheetB} t={t} />
        </div>
        <div style={{ fontSize:12, color:t.textMuted, fontStyle:"italic" }}>
          BTTS = Both Teams to Score. All percentages are statistical estimates from historical data only.
        </div>
      </Card>

      {/* ── Recommendation ── */}
      <Card icon="💡" title="Intelligence Recommendation" accentColor="#4ade80" t={t}>
        <div style={{ background:`rgba(74,222,128,0.08)`, border:"1px solid rgba(74,222,128,0.25)", borderRadius:10, padding:"14px 16px", marginBottom:10 }}>
          <div style={{ fontSize:14, fontWeight:700, color:"#4ade80", marginBottom:6 }}>{recommendation}</div>
          <p style={{ margin:0, fontSize:13, color:t.textDim, lineHeight:1.7 }}>{rationale}</p>
        </div>
      </Card>

      {/* ── Responsible Notice ── */}
      <div style={{ background:"rgba(248,113,113,0.06)", border:"1px solid rgba(248,113,113,0.2)", borderRadius:12, padding:"16px 18px" }}>
        <div style={{ fontSize:13, fontWeight:700, color:"#f87171", marginBottom:7 }}>⚠️ {responsibleNotice.headline}</div>
        <p style={{ margin:"0 0 7px", fontSize:13, color:t.textDim, lineHeight:1.75 }}>{responsibleNotice.body}</p>
        <p style={{ margin:0, fontSize:12, color:t.textMuted, fontWeight:600 }}>🆘 {responsibleNotice.helpLine}</p>
      </div>

    </div>
  );
}
