/**
 * TeamComparison.jsx — Bokamoso LottoVision v1.4.0
 * Side-by-side team header with ELO, tier badge, and
 * strength score display.
 */
export default function TeamComparison({ meta, confidence, t }) {
  const { teamA, teamB, flagA, flagB, colorA, colorB, shortA, shortB,
          eloA, eloB, strengthA, strengthB, tierA, tierB, generatedAt } = meta;

  const Avatar = ({ name, flag, color, short, elo, strength, tier }) => (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:8, flex:1 }}>
      <div style={{ width:56, height:56, borderRadius:"50%", background:color, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, fontWeight:900, color:"#fff", fontFamily:"monospace", boxShadow:`0 0 16px ${color}44` }}>
        {short}
      </div>
      <div style={{ textAlign:"center" }}>
        <div style={{ fontSize:15, fontWeight:800, color:t.text, lineHeight:1.2 }}>{name}</div>
        <div style={{ fontSize:12, color:t.textMuted, marginTop:2 }}>{flag}</div>
      </div>
      <div style={{ display:"flex", gap:6, flexWrap:"wrap", justifyContent:"center" }}>
        {tier && (
          <span style={{ fontSize:10, padding:"2px 8px", borderRadius:99, background:`${tier.color}20`, border:`1px solid ${tier.color}40`, color:tier.color, fontWeight:700 }}>
            {tier.label}
          </span>
        )}
        <span style={{ fontSize:10, padding:"2px 8px", borderRadius:99, background:t.accentBg, border:`1px solid ${t.accentBorder}`, color:t.accent, fontWeight:700 }}>
          ELO {elo}
        </span>
      </div>
      {/* Strength arc */}
      <div style={{ position:"relative", width:64, height:32 }}>
        <svg width="64" height="32" viewBox="0 0 64 32">
          <path d="M 4 30 A 28 28 0 0 1 60 30" fill="none" stroke={t.trackBg} strokeWidth="5" strokeLinecap="round"/>
          <path d="M 4 30 A 28 28 0 0 1 60 30" fill="none"
            stroke={color} strokeWidth="5" strokeLinecap="round"
            strokeDasharray={`${(strength/100)*88} 88`}/>
        </svg>
        <div style={{ position:"absolute", bottom:0, left:"50%", transform:"translateX(-50%)", fontSize:12, fontWeight:800, color }}>
          {strength}
        </div>
      </div>
      <div style={{ fontSize:10, color:t.textMuted }}>Strength score</div>
    </div>
  );

  return (
    <div style={{ background:t.surface??t.bg, border:`1px solid ${t.accentBorder}`, borderRadius:14, padding:"20px 22px" }}>
      <div style={{ fontSize:11, fontWeight:700, color:t.accent, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:14 }}>
        ⚽ Bokamoso Match Intelligence Report
      </div>

      <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:18, flexWrap:"wrap" }}>
        <Avatar name={teamA} flag={flagA} color={colorA} short={shortA} elo={eloA} strength={strengthA} tier={tierA}/>

        <div style={{ textAlign:"center", flexShrink:0, padding:"0 8px" }}>
          <div style={{ fontSize:24, fontWeight:900, color:t.textMuted, lineHeight:1 }}>VS</div>
          <div style={{ fontSize:10, color:t.textMuted, marginTop:4 }}>Generated {generatedAt}</div>
          <div style={{ marginTop:8, display:"flex", gap:8, justifyContent:"center" }}>
            {eloA !== eloB && (
              <div style={{ fontSize:11, color: eloA > eloB ? colorA : colorB, fontWeight:700 }}>
                {eloA > eloB ? `${teamA} rated higher` : `${teamB} rated higher`} (+{Math.abs(eloA - eloB)})
              </div>
            )}
          </div>
        </div>

        <Avatar name={teamB} flag={flagB} color={colorB} short={shortB} elo={eloB} strength={strengthB} tier={tierB}/>
      </div>

      {/* Confidence badge */}
      <div style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 14px", background:`${confidence.color}15`, border:`1px solid ${confidence.color}35`, borderRadius:9 }}>
        <div style={{ position:"relative", width:40, height:40, flexShrink:0 }}>
          <svg viewBox="0 0 40 40" width="40" height="40">
            <circle cx="20" cy="20" r="16" fill="none" stroke={t.cardBorder} strokeWidth="3.5"/>
            <circle cx="20" cy="20" r="16" fill="none" stroke={confidence.color} strokeWidth="3.5"
              strokeDasharray={`${(confidence.score/100)*100.5} 100.5`}
              strokeLinecap="round" transform="rotate(-90 20 20)"/>
            <text x="20" y="24" textAnchor="middle" fill={confidence.color} fontSize="10" fontWeight="800" fontFamily="system-ui">
              {confidence.score}
            </text>
          </svg>
        </div>
        <div>
          <div style={{ fontSize:13, fontWeight:700, color:confidence.color }}>{confidence.label} Confidence</div>
          <div style={{ fontSize:12, color:t.textMuted, maxWidth:320 }}>{confidence.desc}</div>
        </div>
      </div>
    </div>
  );
}
