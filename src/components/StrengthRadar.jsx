/**
 * StrengthRadar.jsx — Bokamoso LottoVision v1.4.0
 * SVG pentagon radar chart for team attribute comparison.
 * Attributes: Attack · Defence · Midfield · Home · Form
 */
export default function StrengthRadar({ attributes, colorA, colorB, nameA, nameB, t }) {
  const SIZE   = 180;
  const CENTER = SIZE / 2;
  const RADIUS = 68;
  const attrs  = attributes ?? [];
  const n      = attrs.length;
  if (!n) return null;

  // Compute polygon vertices for a value (0–100)
  const vertex = (i, val) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    const r = (val / 100) * RADIUS;
    return { x: CENTER + r * Math.cos(angle), y: CENTER + r * Math.sin(angle) };
  };

  const gridLevels = [20, 40, 60, 80, 100];
  const labelPts = attrs.map((_, i) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    return { x: CENTER + (RADIUS + 18) * Math.cos(angle), y: CENTER + (RADIUS + 18) * Math.sin(angle) };
  });

  const polyPath = (vals) =>
    vals.map((v, i) => { const { x, y } = vertex(i, v); return `${x},${y}`; }).join(" ");

  const valsA = attrs.map((a) => a.a ?? 0);
  const valsB = attrs.map((a) => a.b ?? 0);

  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:10 }}>
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} style={{ overflow:"visible" }}>

        {/* Grid rings */}
        {gridLevels.map((lvl) => (
          <polygon key={lvl}
            points={polyPath(Array(n).fill(lvl))}
            fill="none"
            stroke={t.cardBorder}
            strokeWidth="0.8"
            strokeDasharray={lvl < 100 ? "2 2" : "none"}
          />
        ))}

        {/* Axis spokes */}
        {attrs.map((_, i) => {
          const outer = vertex(i, 100);
          return <line key={i} x1={CENTER} y1={CENTER} x2={outer.x} y2={outer.y} stroke={t.cardBorder} strokeWidth="0.8"/>;
        })}

        {/* Team B polygon (filled, behind) */}
        <polygon points={polyPath(valsB)} fill={`${colorB}22`} stroke={colorB} strokeWidth="1.8" strokeLinejoin="round"/>

        {/* Team A polygon (filled, front) */}
        <polygon points={polyPath(valsA)} fill={`${colorA}22`} stroke={colorA} strokeWidth="1.8" strokeLinejoin="round"/>

        {/* Data point dots - Team A */}
        {valsA.map((v, i) => { const { x, y } = vertex(i, v); return <circle key={i} cx={x} cy={y} r="3.5" fill={colorA}/>; })}
        {/* Data point dots - Team B */}
        {valsB.map((v, i) => { const { x, y } = vertex(i, v); return <circle key={i} cx={x} cy={y} r="3" fill={colorB} opacity="0.85"/>; })}

        {/* Axis labels */}
        {attrs.map((a, i) => {
          const { x, y } = labelPts[i];
          const anchor = x < CENTER - 5 ? "end" : x > CENTER + 5 ? "start" : "middle";
          return (
            <text key={i} x={x} y={y + 3} textAnchor={anchor} fontSize="9" fill={t.textMuted} fontFamily="system-ui">
              {a.label}
            </text>
          );
        })}
      </svg>

      {/* Legend */}
      <div style={{ display:"flex", gap:14, fontSize:11 }}>
        <span style={{ display:"flex", alignItems:"center", gap:5 }}>
          <span style={{ width:12, height:3, background:colorA, display:"inline-block", borderRadius:2 }}/>
          <span style={{ color:colorA, fontWeight:600 }}>{nameA}</span>
        </span>
        <span style={{ display:"flex", alignItems:"center", gap:5 }}>
          <span style={{ width:12, height:3, background:colorB, display:"inline-block", borderRadius:2 }}/>
          <span style={{ color:colorB, fontWeight:600 }}>{nameB}</span>
        </span>
      </div>

      {/* Attribute diff table */}
      <div style={{ width:"100%", display:"flex", flexDirection:"column", gap:4, marginTop:4 }}>
        {attrs.map((a) => (
          <div key={a.attr} style={{ display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ minWidth:64, fontSize:11, color: a.diff > 3 ? colorA : a.diff < -3 ? colorB : t.textMuted, fontWeight: Math.abs(a.diff) > 3 ? 700 : 400 }}>{a.label}</span>
            <div style={{ flex:1, height:5, background:t.trackBg, borderRadius:3, overflow:"hidden", position:"relative" }}>
              {/* Team A bar from centre */}
              <div style={{ position:"absolute", top:0, left:"50%", width:`${Math.max(0, a.diff)/2}%`, height:"100%", background:colorA, borderRadius:3 }}/>
              {/* Team B bar from centre */}
              <div style={{ position:"absolute", top:0, right:"50%", width:`${Math.max(0, -a.diff)/2}%`, height:"100%", background:colorB, borderRadius:3 }}/>
            </div>
            <span style={{ fontSize:11, color:t.textMuted, minWidth:32, textAlign:"right" }}>{a.a} / {a.b}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
