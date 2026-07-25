/**
 * footballEngine.js — Bokamoso LottoVision v1.3.0
 * Football Analysis Module — Fully Local Engine
 * ─────────────────────────────────────────────────────────────
 * Analyses head-to-head records and recent form to generate
 * a structured MatchIntelligenceReport. No internet required.
 *
 * Sections produced:
 *  1. Executive Summary
 *  2. Head-to-Head Record
 *  3. Recent Form (both teams)
 *  4. Goals Analysis
 *  5. Home / Away Tendencies
 *  6. Match Outcome Probabilities
 *  7. Key Betting Markets (BTTS, Over/Under, Clean Sheets)
 *  8. Confidence Index
 *  9. Strategy Recommendation
 * 10. Responsible Gaming Notice
 */

import { getH2HMatches, getRecentForm, getTeam } from "../data/footballData";

// ── Helpers ───────────────────────────────────────────────────
const pct = (n, d) => (d ? ((n / d) * 100).toFixed(1) : "0.0");
const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
const round1 = (n) => Math.round(n * 10) / 10;

function formString(matches, teamId) {
  return [...matches]
    .slice(-5)
    .map((m) => {
      if (m.homeId === teamId) return m.homeGoals > m.awayGoals ? "W" : m.homeGoals < m.awayGoals ? "L" : "D";
      return m.awayGoals > m.homeGoals ? "W" : m.awayGoals < m.homeGoals ? "L" : "D";
    })
    .join(" ");
}

function formPoints(matches, teamId) {
  return matches.reduce((pts, m) => {
    const isHome = m.homeId === teamId;
    const gf = isHome ? m.homeGoals : m.awayGoals;
    const ga = isHome ? m.awayGoals : m.homeGoals;
    return pts + (gf > ga ? 3 : gf === ga ? 1 : 0);
  }, 0);
}

function goalsStats(matches) {
  const total = matches.length;
  if (!total) return { avgTotal: 0, btts: 0, over25: 0, over15: 0 };
  const totalGoals = matches.map((m) => m.homeGoals + m.awayGoals);
  const btts = matches.filter((m) => m.homeGoals > 0 && m.awayGoals > 0).length;
  const o25  = matches.filter((m) => m.homeGoals + m.awayGoals > 2.5).length;
  const o15  = matches.filter((m) => m.homeGoals + m.awayGoals > 1.5).length;
  return {
    avgTotal: round1(avg(totalGoals)),
    btts:     +pct(btts, total),
    over25:   +pct(o25, total),
    over15:   +pct(o15, total),
    maxGoals: Math.max(...totalGoals),
    minGoals: Math.min(...totalGoals),
  };
}

// ── Confidence Index ──────────────────────────────────────────
function computeFootballConfidence(h2hCount, formCountA, formCountB) {
  const h2hScore   = Math.min(40, Math.round((h2hCount / 20) * 40));
  const formScore  = Math.min(35, Math.round(((formCountA + formCountB) / 2 / 10) * 35));
  const qualScore  = h2hCount >= 5 && formCountA >= 5 && formCountB >= 5 ? 25 : Math.round(((h2hCount + formCountA + formCountB) / 40) * 25);
  const score      = Math.min(100, h2hScore + formScore + qualScore);

  let label, color, desc;
  if (score >= 80)      { label = "High";      color = "#4ade80"; desc = `Strong dataset with ${h2hCount} H2H records and solid recent form data.`; }
  else if (score >= 55) { label = "Moderate";  color = "#e8b84b"; desc = `Adequate dataset. Probabilities carry some statistical noise.`; }
  else if (score >= 30) { label = "Low";        color = "#fb923c"; desc = `Limited data. Only ${h2hCount} H2H matches found. Treat probabilities as indicative.`; }
  else                  { label = "Very Low";   color = "#f87171"; desc = "Insufficient data for reliable analysis. Add more match history."; }

  return { score, label, color, desc };
}

// ── Outcome probabilities (ELO-inspired form weighting) ──────
function computeOutcomeProbabilities(h2hMatches, formA, formB, teamAId, teamBId) {
  const total = h2hMatches.length;

  // H2H base
  const h2hWinA  = h2hMatches.filter((m) => (m.homeId === teamAId && m.homeGoals > m.awayGoals) || (m.awayId === teamAId && m.awayGoals > m.homeGoals)).length;
  const h2hDraw  = h2hMatches.filter((m) => m.homeGoals === m.awayGoals).length;
  const h2hWinB  = total - h2hWinA - h2hDraw;

  const h2hPA = total ? h2hWinA / total : 0.34;
  const h2hPD = total ? h2hDraw  / total : 0.28;
  const h2hPB = total ? h2hWinB  / total : 0.38;

  // Form weight (last 5 matches)
  const fmA = formA.slice(-5);
  const fmB = formB.slice(-5);
  const ptA = formPoints(fmA, teamAId) / Math.max(fmA.length * 3, 1);
  const ptB = formPoints(fmB, teamBId) / Math.max(fmB.length * 3, 1);

  const formPA = ptA / (ptA + ptB + 0.001);
  const formPB = ptB / (ptA + ptB + 0.001);
  const formPD = 1 - formPA - formPB;

  // Weighted blend: 60% H2H, 40% form
  const W = total >= 8 ? 0.6 : 0.3;
  const F = 1 - W;
  let pA = W * h2hPA + F * Math.max(0, formPA);
  let pD = W * h2hPD + F * Math.max(0, formPD * 0.6);
  let pB = W * h2hPB + F * Math.max(0, formPB);

  // Normalise
  const sum = pA + pD + pB;
  pA = Math.max(0.05, pA / sum); pD = Math.max(0.05, pD / sum); pB = Math.max(0.05, pB / sum);
  const s2 = pA + pD + pB;
  pA /= s2; pD /= s2; pB /= s2;

  return {
    homeWin: +(pA * 100).toFixed(1),
    draw:    +(pD * 100).toFixed(1),
    awayWin: +(pB * 100).toFixed(1),
    mostLikely: pA > pD && pA > pB ? "Home Win" : pB > pD ? "Away Win" : "Draw",
    mostLikelyPct: +(Math.max(pA, pD, pB) * 100).toFixed(1),
  };
}

// ── Main export ───────────────────────────────────────────────
export function generateMatchReport({ teamAId, teamBId, h2hCount = 20, formCount = 10 }) {
  const teamA = getTeam(teamAId);
  const teamB = getTeam(teamBId);
  if (!teamA || !teamB) return null;

  const h2h   = getH2HMatches(teamAId, teamBId, h2hCount);
  const formA = getRecentForm(teamAId, formCount);
  const formB = getRecentForm(teamBId, formCount);

  const confidence = computeFootballConfidence(h2h.length, formA.length, formB.length);

  // ── H2H Record ──────────────────────────────────────────
  const totalH2H = h2h.length;
  const winsA = h2h.filter((m) =>
    (m.homeId === teamAId && m.homeGoals > m.awayGoals) ||
    (m.awayId === teamAId && m.awayGoals > m.homeGoals)
  ).length;
  const draws = h2h.filter((m) => m.homeGoals === m.awayGoals).length;
  const winsB = totalH2H - winsA - draws;
  const goalsForA_h2h  = h2h.reduce((s, m) => s + (m.homeId === teamAId ? m.homeGoals : m.awayGoals), 0);
  const goalsForB_h2h  = h2h.reduce((s, m) => s + (m.homeId === teamBId ? m.homeGoals : m.awayGoals), 0);

  const h2hRecord = {
    total: totalH2H,
    winsA, draws, winsB,
    winPctA: +pct(winsA, totalH2H),
    drawPct: +pct(draws, totalH2H),
    winPctB: +pct(winsB, totalH2H),
    avgGoalsA: round1(totalH2H ? goalsForA_h2h / totalH2H : 0),
    avgGoalsB: round1(totalH2H ? goalsForB_h2h / totalH2H : 0),
    recentFive: h2h.slice(-5).map((m) => ({
      date: m.date,
      score: `${m.homeGoals}–${m.awayGoals}`,
      homeId: m.homeId, awayId: m.awayId,
      result: m.result,
    })),
    dominantTeam: winsA > winsB ? teamA.name : winsB > winsA ? teamB.name : "Even",
  };

  // ── Recent Form ─────────────────────────────────────────
  const formStatsA = {
    last5:     formString(formA, teamAId),
    points:    formPoints(formA.slice(-5), teamAId),
    maxPoints: 15,
    goalsFor:  round1(avg(formA.map((m) => m.goalsFor  ?? 0))),
    goalsAgainst: round1(avg(formA.map((m) => m.goalsAgainst ?? 0))),
    cleanSheets: formA.filter((m) => (m.goalsAgainst ?? 0) === 0).length,
    wins:  formA.slice(-5).filter((m) => m.result === "W").length,
    draws: formA.slice(-5).filter((m) => m.result === "D").length,
    losses:formA.slice(-5).filter((m) => m.result === "L").length,
  };

  const formStatsB = {
    last5:     formString(formB, teamBId),
    points:    formPoints(formB.slice(-5), teamBId),
    maxPoints: 15,
    goalsFor:  round1(avg(formB.map((m) => m.goalsFor  ?? 0))),
    goalsAgainst: round1(avg(formB.map((m) => m.goalsAgainst ?? 0))),
    cleanSheets: formB.filter((m) => (m.goalsAgainst ?? 0) === 0).length,
    wins:  formB.slice(-5).filter((m) => m.result === "W").length,
    draws: formB.slice(-5).filter((m) => m.result === "D").length,
    losses:formB.slice(-5).filter((m) => m.result === "L").length,
  };

  // ── Goals Analysis ──────────────────────────────────────
  const goalsH2H  = goalsStats(h2h);
  const expectedGoals = round1((formStatsA.goalsFor + formStatsB.goalsFor) / 2 +
    (formStatsA.goalsAgainst + formStatsB.goalsAgainst) / 2);

  // ── Home/Away ───────────────────────────────────────────
  const homeMatchesA = formA.filter((m) => m.isHome);
  const awayMatchesA = formA.filter((m) => !m.isHome);
  const homeMatchesB = formB.filter((m) => m.isHome);
  const awayMatchesB = formB.filter((m) => !m.isHome);

  const homeAway = {
    teamA: {
      homeWinPct: +pct(homeMatchesA.filter((m) => m.result === "W").length, homeMatchesA.length),
      awayWinPct: +pct(awayMatchesA.filter((m) => m.result === "W").length, awayMatchesA.length),
      homeAvgGoals: round1(avg(homeMatchesA.map((m) => m.goalsFor ?? 0))),
      awayAvgGoals: round1(avg(awayMatchesA.map((m) => m.goalsFor ?? 0))),
    },
    teamB: {
      homeWinPct: +pct(homeMatchesB.filter((m) => m.result === "W").length, homeMatchesB.length),
      awayWinPct: +pct(awayMatchesB.filter((m) => m.result === "W").length, awayMatchesB.length),
      homeAvgGoals: round1(avg(homeMatchesB.map((m) => m.goalsFor ?? 0))),
      awayAvgGoals: round1(avg(awayMatchesB.map((m) => m.goalsFor ?? 0))),
    },
  };

  // ── Outcome Probabilities ───────────────────────────────
  const outcomes = computeOutcomeProbabilities(h2h, formA, formB, teamAId, teamBId);

  // ── Markets ─────────────────────────────────────────────
  const btts     = round1((goalsH2H.btts + (formStatsA.goalsFor > 0.8 && formStatsB.goalsFor > 0.8 ? 60 : 40)) / 2);
  const over25   = round1((goalsH2H.over25 + (goalsH2H.avgTotal > 2.5 ? 65 : 45)) / 2);
  const csA      = round1(pct(formStatsA.cleanSheets, formA.length));
  const csB      = round1(pct(formStatsB.cleanSheets, formB.length));

  const markets = {
    btts:      Math.min(95, Math.max(5, +btts.toFixed(1))),
    over25:    Math.min(95, Math.max(5, +over25.toFixed(1))),
    under25:   Math.min(95, Math.max(5, +(100 - over25).toFixed(1))),
    over15:    Math.min(95, Math.max(5, +goalsH2H.over15.toFixed(1))),
    cleanSheetA: +csA,
    cleanSheetB: +csB,
    expectedGoals,
  };

  // ── Strategy recommendation ─────────────────────────────
  const best = outcomes.mostLikely;
  const formLead = formStatsA.points > formStatsB.points ? teamA.name : formStatsB.points > formStatsA.points ? teamB.name : null;
  let recommendation, rationale;

  if (outcomes.homeWin >= 50) {
    recommendation = `Back ${teamA.name} (Home Win)`;
    rationale = `${teamA.name} holds a ${outcomes.homeWin}% probability based on H2H history and current form. ${formLead ? `${formLead} has the better recent form.` : "Form is evenly matched."}`;
  } else if (outcomes.awayWin >= 45) {
    recommendation = `Back ${teamB.name} (Away Win)`;
    rationale = `${teamB.name} shows ${outcomes.awayWin}% probability. ${formLead ? `${formLead} is in better form currently.` : ""}`;
  } else {
    recommendation = "Draw or Low-Scoring Match";
    rationale = `Neither team dominates strongly. Draw probability sits at ${outcomes.draw}%. Under 2.5 goals (${markets.under25}%) may offer value.`;
  }

  // ── Executive Summary ───────────────────────────────────
  const summary =
    `This report analyses ${totalH2H} head-to-head matches between ${teamA.name} and ${teamB.name}, ` +
    `combined with ${formA.length} recent form matches per side. ` +
    `${teamA.name} leads the H2H record with ${winsA} wins (${pct(winsA, totalH2H)}%), ` +
    `${teamB.name} has ${winsB} wins (${pct(winsB, totalH2H)}%), and ${draws} matches ended level. ` +
    `Current form: ${teamA.name} ${formStatsA.last5} vs ${teamB.name} ${formStatsB.last5}. ` +
    `The most likely outcome is a <strong>${best}</strong> (${outcomes.mostLikelyPct}%). ` +
    `Average goals in H2H fixtures: ${goalsH2H.avgTotal} per game. ` +
    `Intelligence Confidence: ${confidence.label} (${confidence.score}/100).`;

  return {
    meta: {
      teamA:       teamA.name,
      teamB:       teamB.name,
      flagA:       teamA.flag,
      flagB:       teamB.flag,
      colorA:      teamA.color,
      colorB:      teamB.color,
      shortA:      teamA.short,
      shortB:      teamB.short,
      generatedAt: new Date().toLocaleString("en-GB"),
      version:     "1.3.0",
    },
    confidence,
    executiveSummary: summary,
    h2hRecord,
    formA: formStatsA,
    formB: formStatsB,
    goalsAnalysis: { ...goalsH2H, expectedGoals },
    homeAway,
    outcomes,
    markets,
    recommendation,
    rationale,
    responsibleNotice: {
      headline: "Statistical Analysis Only — Not Betting Advice",
      body:
        "All probabilities in this report are statistical estimates derived from historical match data. " +
        "Football outcomes are influenced by countless unpredictable factors including injuries, referee decisions, " +
        "weather, and player form on the day. Past results do not guarantee future outcomes. " +
        "This tool is for educational and entertainment purposes only. Never bet more than you can afford to lose.",
      helpLine: "National Responsible Gambling Programme (SA): 0800 006 008 (free, 24/7)",
    },
  };
}
