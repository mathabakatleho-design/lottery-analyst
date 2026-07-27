/**
 * h2hEngine.js — Bokamoso LottoVision v1.4.0
 * Head-to-head record analysis, venue splits, goal trends,
 * and historical pattern detection.
 */
import { getH2HMatches, getTeam } from "../../data/footballData";

const avg = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
const pct = (n, d) => d ? +((n / d) * 100).toFixed(1) : 0;

/** Full H2H analysis between two teams */
export function analyseH2H(teamAId, teamBId, count = 20) {
  const matches  = getH2HMatches(teamAId, teamBId, count);
  const teamA    = getTeam(teamAId);
  const teamB    = getTeam(teamBId);
  const total    = matches.length;
  if (!total) return null;

  // Result tallies from teamA's perspective
  const winsA = matches.filter((m) =>
    (m.homeId === teamAId && m.homeGoals > m.awayGoals) ||
    (m.awayId === teamAId && m.awayGoals > m.homeGoals)
  ).length;
  const draws = matches.filter((m) => m.homeGoals === m.awayGoals).length;
  const winsB = total - winsA - draws;

  // Goals
  const goalsA = matches.reduce((s, m) =>
    s + (m.homeId === teamAId ? m.homeGoals : m.awayGoals), 0);
  const goalsB = matches.reduce((s, m) =>
    s + (m.homeId === teamBId ? m.homeGoals : m.awayGoals), 0);
  const totalGoals = matches.map((m) => m.homeGoals + m.awayGoals);

  // BTTS & Over/Under
  const btts  = matches.filter((m) => m.homeGoals > 0 && m.awayGoals > 0).length;
  const over25= matches.filter((m) => m.homeGoals + m.awayGoals > 2.5).length;
  const over15= matches.filter((m) => m.homeGoals + m.awayGoals > 1.5).length;

  // Home/away venue splits for teamA
  const asHome = matches.filter((m) => m.homeId === teamAId);
  const asAway = matches.filter((m) => m.awayId === teamAId);
  const homeWinsA = asHome.filter((m) => m.homeGoals > m.awayGoals).length;
  const awayWinsA = asAway.filter((m) => m.awayGoals > m.homeGoals).length;

  // Largest win margins
  const margins = matches.map((m) => ({
    margin: Math.abs(m.homeGoals - m.awayGoals),
    winner: m.homeGoals > m.awayGoals ? m.homeId : m.awayId,
    score:  `${m.homeGoals}–${m.awayGoals}`,
    date:   m.date,
    homeId: m.homeId, awayId: m.awayId,
  })).sort((a, b) => b.margin - a.margin);

  // Recent five
  const recentFive = matches.slice(-5).map((m) => ({
    date:      m.date,
    homeId:    m.homeId,
    awayId:    m.awayId,
    homeGoals: m.homeGoals,
    awayGoals: m.awayGoals,
    score:     `${m.homeGoals}–${m.awayGoals}`,
    result:    m.result,
  })).reverse();

  // Goal trend — is this fixture getting more or less goals over time?
  const firstHalf  = totalGoals.slice(0,  Math.floor(total / 2));
  const secondHalf = totalGoals.slice(Math.floor(total / 2));
  const goalTrend  = avg(secondHalf) > avg(firstHalf) + 0.3 ? "increasing"
    : avg(firstHalf) > avg(secondHalf) + 0.3 ? "decreasing" : "stable";

  const dominantTeam =
    winsA > winsB + 2 ? (teamA?.name ?? "Team A") :
    winsB > winsA + 2 ? (teamB?.name ?? "Team B") : "Evenly matched";

  return {
    total, winsA, draws, winsB,
    winPctA: pct(winsA, total),
    drawPct: pct(draws,  total),
    winPctB: pct(winsB,  total),
    avgGoalsA:   +(goalsA / total).toFixed(2),
    avgGoalsB:   +(goalsB / total).toFixed(2),
    avgTotalGoals: +avg(totalGoals).toFixed(2),
    maxGoals:    Math.max(...totalGoals),
    minGoals:    Math.min(...totalGoals),
    bttsPct:     pct(btts,   total),
    over25Pct:   pct(over25, total),
    over15Pct:   pct(over15, total),
    homeRecord:  { played: asHome.length, winsA: homeWinsA },
    awayRecord:  { played: asAway.length, winsA: awayWinsA },
    biggestWins: margins.slice(0, 3),
    recentFive,
    goalTrend,
    dominantTeam,
    matchList:   matches,
  };
}

/** Quick H2H summary string for executive summary */
export function h2hSummaryLine(h2h, nameA, nameB) {
  if (!h2h) return "No H2H data available.";
  return (
    `In ${h2h.total} previous meetings, ${nameA} leads ${h2h.winsA}–${h2h.winsB} ` +
    `(${h2h.draws} draws). Average goals per game: ${h2h.avgTotalGoals}. ` +
    `BTTS in ${h2h.bttsPct}% of fixtures. ${h2h.dominantTeam} has the historical edge.`
  );
}
