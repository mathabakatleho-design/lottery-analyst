/**
 * ProbabilityBar.jsx — Bokamoso LottoVision v1.4.0
 * Reusable three-way probability bar (Home / Draw / Away)
 */
export default function ProbabilityBar({ labelA, labelB, pctA, pctD, pctB, colorA, colorB, size = "normal", t }) {
  const h = size === "large" ? 24 : size === "small" ? 12 : 18;
  const fs = size === "large" ? 13 : size === "small" ? 10 : 11;
  const accentColor = t?.accent ?? "#e8b84b";
  const drawBg = t ? `${t.accentBg}` : "rgba(232,184,75,0.25)";

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5, fontSize:12, fontWeight:600 }}>
        <span style={{ color:colorA }}>{labelA}</span>
        <span style={{ color:t?.textMuted ?? "#6b7694" }}>Draw</span>
        <span style={{ color:colorB }}>{labelB}</span>
      </div>
      <div style={{ display:"flex", height:h, borderRadius:h/2, overflow:"hidden", gap:2 }}>
        <div style={{ width:`${pctA}%`, background:colorA, display:"flex", alignItems:"center", justifyContent:"center", fontSize:fs, fontWeight:700, color:"#fff", minWidth:28, borderRadius:`${h/2}px 0 0 ${h/2}px`, transition:"width 0.5s ease" }}>
          {pctA}%
        </div>
        <div style={{ width:`${pctD}%`, background:drawBg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:fs, fontWeight:700, color:accentColor, transition:"width 0.5s ease" }}>
          {pctD}%
        </div>
        <div style={{ width:`${pctB}%`, background:colorB, display:"flex", alignItems:"center", justifyContent:"center", fontSize:fs, fontWeight:700, color:"#fff", minWidth:28, borderRadius:`0 ${h/2}px ${h/2}px 0`, transition:"width 0.5s ease" }}>
          {pctB}%
        </div>
      </div>
      <div style={{ display:"flex", justifyContent:"space-between", marginTop:5, fontSize:11, color:t?.textMuted ?? "#6b7694" }}>
        <span>{pctA}% probability</span>
        <span>{pctD}%</span>
        <span>{pctB}% probability</span>
      </div>
    </div>
  );
}
