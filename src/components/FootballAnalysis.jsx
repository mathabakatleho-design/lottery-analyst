/**
 * FootballAnalysis.jsx — Bokamoso LottoVision v1.3.0
 * ─────────────────────────────────────────────────────────────
 * Full football analysis page:
 *  - Competition + team selector
 *  - Head-to-head record
 *  - Recent form (both teams)
 *  - Match Intelligence Report via footballEngine
 */
import { useState, useMemo } from "react";
import { COMPETITIONS, TEAMS, getTeamsByComp } from "../data/footballData";
import { generateMatchReport }                  from "../utils/footballEngine";
import MatchReport                              from "./MatchReport";

// ── Helpers ───────────────────────────────────────────────────
function getTheme(isDark) {
  return {
    bg:           isDark ? "#0b0d1a"                : "#eef0f8",
    surface:      isDark ? "#0f1226"               : "#ffffff",
    card:         isDark ? "rgba(255,255,255,0.028)": "#ffffff",
    cardBorder:   isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.09)",
    text:         isDark ? "#f0f4ff"               : "#1a1d2e",
    textMuted:    isDark ? "#6b7694"               : "#64748b",
    textDim:      isDark ? "#8a9bb8"               : "#475569",
    accent:       isDark ? "#e8b84b"               : "#a07200",
    accentBg:     isDark ? "rgba(232,184,75,0.12)" : "rgba(160,114,0,0.08)",
    accentBorder: isDark ? "rgba(232,184,75,0.35)" : "rgba(160,114,0,0.35)",
    inputBg:      isDark ? "rgba(255,255,255,0.06)": "#f5f7fb",
    inputBdr:     isDark ? "rgba(255,255,255,0.12)": "rgba(0,0,0,0.12)",
    trackBg:      isDark ? "rgba(255,255,255,0.06)": "rgba(0,0,0,0.07)",
    rowBorder:    isDark ? "rgba(255,255,255,0.05)": "rgba(0,0,0,0.06)",
  };
}

// ── Team avatar ───────────────────────────────────────────────
function TeamAvatar({ team, size = 44, selected = false, onClick, t }) {
  const letter = (team.short || team.name)[0];
  return (
    <button
      onClick={onClick}
      title={team.name}
      aria-pressed={selected}
      style={{
        display: "flex", flexDirection: "column", alignItems: "center", gap: 5,
        background: "none", border: "none", cursor: "pointer", padding: 0,
      }}
    >
      <div style={{
        width: size, height: size, borderRadius: "50%",
        background: selected ? team.color : `${team.color}33`,
        border: `2px solid ${selected ? team.color : "transparent"}`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: Math.round(size * 0.38), fontWeight: 900, color: selected ? "#fff" : team.color,
        fontFamily: "monospace", transition: "all 0.15s",
        boxShadow: selected ? `0 0 12px ${team.color}66` : "none",
      }}>
        {team.short?.slice(0, 3) || letter}
      </div>
      <div style={{ fontSize: 10, color: selected ? t.accent : t.textMuted, fontWeight: selected ? 700 : 400, maxWidth: 64, textAlign: "center", lineHeight: 1.3 }}>
        {team.name}
      </div>
    </button>
  );
}

// ── Competition tab ───────────────────────────────────────────
function CompTab({ comp, active, onClick, t }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      style={{
        display: "flex", alignItems: "center", gap: 6,
        padding: "7px 13px", borderRadius: 8, border: "none", cursor: "pointer",
        background: active ? t.accentBg : "transparent",
        color:      active ? t.accent   : t.textMuted,
        fontWeight: active ? 700 : 400, fontSize: 13, whiteSpace: "nowrap",
        borderBottom: `2px solid ${active ? t.accent : "transparent"}`,
      }}
    >
      <span>{comp.flag}</span>
      <span>{comp.name}</span>
    </button>
  );
}

// ── Main page ─────────────────────────────────────────────────
export default function FootballAnalysis({ isDark }) {
  const t = getTheme(isDark);

  const [activeComp,  setActiveComp]  = useState("psl");
  const [teamAId,     setTeamAId]     = useState(null);
  const [teamBId,     setTeamBId]     = useState(null);
  const [report,      setReport]      = useState(null);
  const [loading,     setLoading]     = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [regionFilter, setRegionFilter] = useState("all");

  const compTeams = useMemo(
    () => getTeamsByComp(activeComp),
    [activeComp]
  );

  const filteredTeams = useMemo(() => {
    if (!searchQuery) return compTeams;
    const q = searchQuery.toLowerCase();
    return compTeams.filter(
      (t) => t.name.toLowerCase().includes(q) || t.city.toLowerCase().includes(q)
    );
  }, [compTeams, searchQuery]);

  const teamA = compTeams.find((t) => t.id === teamAId) ?? null;
  const teamB = compTeams.find((t) => t.id === teamBId) ?? null;
  const canAnalyse = teamAId && teamBId && teamAId !== teamBId;

  const handleTeamClick = (teamId) => {
    if (teamAId === null) { setTeamAId(teamId); return; }
    if (teamBId === null && teamId !== teamAId) { setTeamBId(teamId); return; }
    if (teamId === teamAId) { setTeamAId(teamBId); setTeamBId(null); return; }
    if (teamId === teamBId) { setTeamBId(null); return; }
    // Both selected — replace the second pick
    setTeamBId(teamId);
    setReport(null);
  };

  const handleCompChange = (compId) => {
    setActiveComp(compId);
    setTeamAId(null); setTeamBId(null);
    setReport(null); setSearchQuery("");
  };

  const runAnalysis = () => {
    if (!canAnalyse) return;
    setLoading(true);
    setReport(null);
    setTimeout(() => {
      const r = generateMatchReport({ teamAId, teamBId });
      setReport(r);
      setLoading(false);
    }, 80);
  };

  const reset = () => {
    setTeamAId(null); setTeamBId(null);
    setReport(null);
  };

  // Group competitions by region for the filter bar
  const REGION_TABS = [
    { id: "all",    label: "All" },
    { id: "Africa", label: "🌍 Africa" },
    { id: "Europe", label: "🇪🇺 Europe" },
    { id: "European Cups", label: "🏆 Cups" },
  ];

  const visibleComps = COMPETITIONS.filter((c) => {
    if (regionFilter === "all") return true;
    if (regionFilter === "Africa")         return ["psl","lesotho","caf-cl"].includes(c.id);
    if (regionFilter === "European Cups")  return ["ucl","uel"].includes(c.id);
    if (regionFilter === "Europe")         return !["psl","lesotho","caf-cl","ucl","uel"].includes(c.id);
    return true;
  });

  const btnG  = { padding:"9px 18px", borderRadius:8, cursor:"pointer", fontSize:13, fontWeight:700, background:t.accentBg, border:`1px solid ${t.accentBorder}`, color:t.accent };
  const btnGh = { padding:"8px 14px", borderRadius:8, cursor:"pointer", fontSize:13, background:"transparent", border:`1px solid ${t.cardBorder}`, color:t.textDim };
  const inputSt = { width:"100%", padding:"9px 13px", borderRadius:8, border:`1px solid ${t.inputBdr}`, background:t.inputBg, color:t.text, fontSize:13, outline:"none", boxSizing:"border-box" };

  return (
    <div style={{ minHeight:"100vh", background:t.bg, color:t.text, fontFamily:"system-ui,-apple-system,sans-serif", paddingBottom:64 }}>

      {/* ── Page header ── */}
      <div style={{ background:t.surface, borderBottom:`1px solid ${t.cardBorder}`, padding:"20px 24px" }}>
        <div style={{ maxWidth:1020, margin:"0 auto" }}>
          <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", flexWrap:"wrap", gap:12 }}>
            <div>
              <div style={{ fontSize:11, fontWeight:700, color:t.accent, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:6 }}>
                ⚽ Bokamoso Football Intelligence
              </div>
              <h1 style={{ margin:0, fontSize:22, fontWeight:800, letterSpacing:"-0.02em", color:t.text }}>
                Football Analysis
              </h1>
              <p style={{ margin:"5px 0 0", fontSize:13, color:t.textMuted }}>
                {TEAMS.length} teams across {COMPETITIONS.length} competitions · Fully local engine
              </p>
            </div>
            {canAnalyse && (
              <div style={{ display:"flex", gap:8 }}>
                <button onClick={runAnalysis} style={btnG}>
                  {loading ? "Analysing…" : "⚽ Generate Match Report"}
                </button>
                <button onClick={reset} style={btnGh}>Reset</button>
              </div>
            )}
          </div>

          {/* Selected teams preview */}
          {(teamA || teamB) && (
            <div style={{ marginTop:16, display:"flex", alignItems:"center", gap:12, flexWrap:"wrap", padding:"12px 16px", background:t.accentBg, border:`1px solid ${t.accentBorder}`, borderRadius:10 }}>
              {teamA ? (
                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <div style={{ width:28, height:28, borderRadius:"50%", background:teamA.color, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:900, color:"#fff" }}>{teamA.short}</div>
                  <span style={{ fontSize:14, fontWeight:700, color:t.text }}>{teamA.name}</span>
                </div>
              ) : <span style={{ fontSize:13, color:t.textMuted }}>Select Team A</span>}

              <span style={{ fontSize:16, fontWeight:900, color:t.textMuted }}>VS</span>

              {teamB ? (
                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <div style={{ width:28, height:28, borderRadius:"50%", background:teamB.color, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:900, color:"#fff" }}>{teamB.short}</div>
                  <span style={{ fontSize:14, fontWeight:700, color:t.text }}>{teamB.name}</span>
                </div>
              ) : <span style={{ fontSize:13, color:t.textMuted }}>Select Team B</span>}

              {!teamB && <span style={{ fontSize:12, color:t.accent, marginLeft:4 }}>← Pick a second team to compare</span>}
            </div>
          )}
        </div>
      </div>

      <div style={{ maxWidth:1020, margin:"0 auto", padding:"20px 16px 0", display:"flex", flexDirection:"column", gap:16 }}>

        {/* ── Region filter ── */}
        <div style={{ display:"flex", gap:4, overflowX:"auto", scrollbarWidth:"none", paddingBottom:2 }}>
          {REGION_TABS.map(({ id, label }) => (
            <button key={id} onClick={() => setRegionFilter(id)}
              style={{ padding:"6px 14px", borderRadius:7, border:"none", cursor:"pointer", fontSize:13, whiteSpace:"nowrap",
                background: regionFilter===id ? t.accentBg : "transparent",
                color:      regionFilter===id ? t.accent   : t.textMuted,
                fontWeight: regionFilter===id ? 700 : 400,
                borderBottom:`2px solid ${regionFilter===id ? t.accent : "transparent"}` }}>
              {label}
            </button>
          ))}
        </div>

        {/* ── Competition tabs ── */}
        <div style={{ background:t.surface, border:`1px solid ${t.cardBorder}`, borderRadius:12, overflow:"hidden" }}>
          <div style={{ display:"flex", gap:0, overflowX:"auto", scrollbarWidth:"none", borderBottom:`1px solid ${t.cardBorder}` }}>
            {visibleComps.map((comp) => (
              <CompTab key={comp.id} comp={comp} active={activeComp===comp.id}
                onClick={() => handleCompChange(comp.id)} t={t} />
            ))}
          </div>

          {/* ── Team grid ── */}
          <div style={{ padding:"16px 18px" }}>
            <div style={{ marginBottom:12 }}>
              <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${compTeams.length} teams in ${COMPETITIONS.find(c=>c.id===activeComp)?.name}…`}
                style={inputSt} />
            </div>

            {!compTeams.length ? (
              <p style={{ margin:0, color:t.textMuted, fontSize:13, textAlign:"center", padding:"24px 0" }}>
                No teams found for this competition in the current database.
              </p>
            ) : (
              <>
                <div style={{ fontSize:11, color:t.textMuted, marginBottom:10 }}>
                  Click to select <strong style={{ color:t.accent }}>Team A</strong>, then click again to select <strong style={{ color:t.accent }}>Team B</strong>
                </div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:12 }}>
                  {filteredTeams.map((team) => (
                    <TeamAvatar key={team.id} team={team} size={42}
                      selected={team.id===teamAId || team.id===teamBId}
                      onClick={() => handleTeamClick(team.id)} t={t} />
                  ))}
                </div>
                {filteredTeams.length === 0 && (
                  <p style={{ color:t.textMuted, fontSize:13, margin:0, textAlign:"center", padding:"16px 0" }}>
                    No teams match "{searchQuery}"
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        {/* ── Instructions (empty state) ── */}
        {!teamA && !teamB && !report && (
          <div style={{ textAlign:"center", padding:"40px 20px", border:`1px dashed ${t.cardBorder}`, borderRadius:14 }}>
            <div style={{ fontSize:48, marginBottom:14 }}>⚽</div>
            <div style={{ fontSize:16, fontWeight:700, color:t.text, marginBottom:8 }}>Select Two Teams to Analyse</div>
            <div style={{ fontSize:13, color:t.textMuted, lineHeight:1.7, maxWidth:420, margin:"0 auto" }}>
              Choose a competition above, then click a team to set <strong style={{ color:t.accent }}>Team A</strong>,
              click another for <strong style={{ color:t.accent }}>Team B</strong>, and hit{" "}
              <strong style={{ color:t.accent }}>Generate Match Report</strong> for a full statistical analysis.
            </div>
            <div style={{ marginTop:14, display:"flex", gap:8, justifyContent:"center", flexWrap:"wrap", fontSize:12, color:t.textMuted }}>
              {["🔄 H2H Record","📈 Recent Form","⚽ Goals Analysis","📊 Market Probabilities","💡 Strategy Recommendation"].map(f => (
                <span key={f} style={{ padding:"4px 10px", borderRadius:99, background:t.accentBg, border:`1px solid ${t.accentBorder}`, color:t.accent }}>{f}</span>
              ))}
            </div>
          </div>
        )}

        {/* ── Loading ── */}
        {loading && (
          <div style={{ display:"flex", alignItems:"center", gap:12, padding:"20px", color:t.textMuted, fontSize:14 }}>
            <div style={{ width:20, height:20, border:`2px solid ${t.accentBorder}`, borderTopColor:t.accent, borderRadius:"50%", animation:"spin 0.8s linear infinite", flexShrink:0 }}/>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
            Generating Match Intelligence Report…
          </div>
        )}

        {/* ── Report ── */}
        {report && !loading && <MatchReport report={report} t={t} />}

        {/* ── Competitions directory ── */}
        {!report && !loading && (
          <div style={{ background:t.surface, border:`1px solid ${t.cardBorder}`, borderRadius:12, padding:"18px 20px" }}>
            <div style={{ fontSize:14, fontWeight:700, color:t.textDim, marginBottom:14 }}>
              📋 Supported Competitions ({COMPETITIONS.length})
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:8 }}>
              {COMPETITIONS.map((comp) => (
                <button key={comp.id} onClick={() => { handleCompChange(comp.id); setRegionFilter("all"); }}
                  style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 12px", borderRadius:9, cursor:"pointer",
                    background:activeComp===comp.id ? t.accentBg : t.card,
                    border:`1px solid ${activeComp===comp.id ? t.accentBorder : t.cardBorder}`,
                    textAlign:"left" }}>
                  <span style={{ fontSize:18 }}>{comp.flag}</span>
                  <div>
                    <div style={{ fontSize:13, fontWeight:600, color:activeComp===comp.id ? t.accent : t.text }}>{comp.name}</div>
                    <div style={{ fontSize:11, color:t.textMuted }}>{comp.country} · {getTeamsByComp(comp.id).length} teams</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
