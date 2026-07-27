/**
 * FormDisplay.jsx — Bokamoso LottoVision v1.4.0
 * Renders a team's recent form string, streak, momentum bar,
 * and key stats in a compact or expanded layout.
 */
function FormBadge({ result, size = 26 }) {
  const map = { W:["#4ade80","#052e16"], D:["#e8b84b","#1a1200"], L:["#f87171","#2d0a0a"] };
  const [bg, fg] = map[result] ?? ["#6b7280","#fff"];
  return (
    <div style={{ width:size, height:size, borderRadius:size*0.28, background:bg, color:fg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:size*0.42, fontWeight:800, fontFamily:"monospace", flexShrink:0 }}>
      {result}
    </div>
  );
}

function MomentumBar({ score, t }) {
  const pct   = Math.round(((score + 100) / 200) * 100);
  const color = score > 15 ? "#4ade80" : score < -15 ? "#f87171" : "#e8b84b";
  return (
    <div>
      <div style={{ fontSize:10, color:t.textMuted, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:3 }}>Momentum</div>
      <div style={{ position:"relative", height:6, background:t.trackBg, borderRadius:3, overflow:"hidden" }}>
        <div style={{ position:"absolute", left:0, top:0, width:`${pct}%`, height:"100%", background:color, borderRadius:3, transition:"width 0.5s ease" }}/>
        <div style={{ position:"absolute", left:"50%", top:0, width:1, height:"100%", background:t.cardBorder }}/>
      </div>
      <div style={{ fontSize:10, color, fontWeight:600, marginTop:2, textAlign:"center" }}>
        {score > 15 ? "▲ Improving" : score < -15 ? "▼ Declining" : "→ Stable"}
      </div>
    </div>
  );
}

export default function FormDisplay({ form, teamName, teamColor, compact = false, t }) {
  if (!form) return null;
  const last5 = form.results?.slice(-5) ?? [];

  if (compact) {
    return (
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:8 }}>
        <div style={{ fontSize:12, fontWeight:700, color:teamColor }}>{teamName}</div>
        <div style={{ display:"flex", gap:3 }}>
          {last5.map((r, i) => <FormBadge key={i} result={r} size={22} />)}
        </div>
        <div style={{ fontSize:12, fontWeight:700, color:t.accent }}>{form.formRating}/10</div>
        <div style={{ fontSize:10, color:t.textMuted }}>{form.streak?.label ?? "-"}</div>
      </div>
    );
  }

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
      <div style={{ fontSize:13, fontWeight:700, color:teamColor, marginBottom:2 }}>{teamName}</div>

      {/* Form string */}
      <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
        {last5.map((r, i) => <FormBadge key={i} result={r} size={28} />)}
      </div>

      {/* Key stats */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:6 }}>
        {[
          ["Form Rating", `${form.formRating}/10`, teamColor],
          ["Points",      `${form.points}/${form.maxPoints}`, t.textDim],
          ["Streak",      form.streak?.label ?? "-", form.streak?.type==="W"?"#4ade80":form.streak?.type==="L"?"#f87171":"#e8b84b"],
          ["Goals For",   form.avgGoalsFor ?? 0,   "#4ade80"],
          ["Goals Ag.",   form.avgGoalsAgainst ?? 0,"#f87171"],
          ["Clean Sheets",form.cleanSheets ?? 0,   "#60a5fa"],
        ].map(([label, val, color]) => (
          <div key={label} style={{ background:t.surface??t.bg, border:`1px solid ${t.cardBorder}`, borderRadius:7, padding:"7px 9px" }}>
            <div style={{ fontSize:9, color:t.textMuted, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:2 }}>{label}</div>
            <div style={{ fontSize:15, fontWeight:700, color, lineHeight:1 }}>{val}</div>
          </div>
        ))}
      </div>

      {/* W/D/L breakdown */}
      <div style={{ display:"flex", gap:8, fontSize:12 }}>
        {[["W", form.wins, "#4ade80"], ["D", form.draws, "#e8b84b"], ["L", form.losses, "#f87171"]].map(([r, n, c]) => (
          <div key={r} style={{ display:"flex", alignItems:"center", gap:4, color:t.textMuted }}>
            <FormBadge result={r} size={18} />
            <span style={{ color:c, fontWeight:700 }}>{n}</span>
          </div>
        ))}
      </div>

      {/* Momentum */}
      <MomentumBar score={form.momentum ?? 0} t={t} />
    </div>
  );
}
