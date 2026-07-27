/**
 * formEngine.js — Bokamoso LottoVision v1.4.0
 * Analyses recent match form, computes streaks, momentum,
 * and goal-scoring/conceding patterns per team.
 */
import { getRecentForm } from "../../data/footballData";
import { getRating }     from "../../data/teamRatings";

/** Points earned from a results array */
export function formPoints(results) {
  return results.reduce((pts, r) => pts + (r === "W" ? 3 : r === "D" ? 1 : 0), 0);
}

/** Current streak: e.g. "W3" "D1" "L2" */
export function currentStreak(results) {
  if (!results.length) return { type: "-", count: 0, label: "-" };
  const last = results[results.length - 1];
  let count = 0;
  for (let i = results.length - 1; i >= 0; i--) {
    if (results[i] === last) count++;
    else break;
  }
  const label = last === "W" ? `W${count}` : last === "D" ? `D${count}` : `L${count}`;
  return { type: last, count, label };
}

/** Form momentum score −100 → +100 (positive = improving) */
export function momentumScore(results) {
  if (results.length < 2) return 0;
  const half = Math.ceil(results.length / 2);
  const recent = results.slice(-half);
  const older  = results.slice(0, -half);
  const pts = (arr) => formPoints(arr) / Math.max(arr.length * 3, 1);
  const diff = (pts(recent) - pts(older)) * 100;
  return Math.round(Math.max(-100, Math.min(100, diff)));
}

/** Full form analysis for a team over last N matches */
export function analyseForm(teamId, count = 10) {
  const matches = getRecentForm(teamId, count);
  const results = matches.map((m) => m.result ?? "?");
  const goalsFor     = matches.map((m) => m.goalsFor ?? 0);
  const goalsAgainst = matches.map((m) => m.goalsAgainst ?? 0);

  const wins   = results.filter((r) => r === "W").length;
  const draws  = results.filter((r) => r === "D").length;
  const losses = results.filter((r) => r === "L").length;
  const pts    = formPoints(results);
  const maxPts = results.length * 3;

  const avgGF = goalsFor.length ? +(goalsFor.reduce((a, b) => a + b, 0) / goalsFor.length).toFixed(2) : 0;
  const avgGA = goalsAgainst.length ? +(goalsAgainst.reduce((a, b) => a + b, 0) / goalsAgainst.length).toFixed(2) : 0;

  const cleanSheets = matches.filter((m) => (m.goalsAgainst ?? 0) === 0).length;
  const failedToScore = matches.filter((m) => (m.goalsFor ?? 0) === 0).length;
  const btts = matches.filter((m) => (m.goalsFor ?? 0) > 0 && (m.goalsAgainst ?? 0) > 0).length;

  const streak   = currentStreak(results);
  const momentum = momentumScore(results);
  const rating   = getRating(teamId);

  // Form rating 0–10
  const formRating = +((pts / Math.max(maxPts, 1)) * 10).toFixed(1);

  // Home vs away split
  const homeMatches = matches.filter((m) => m.isHome);
  const awayMatches = matches.filter((m) => !m.isHome);
  const homeWins  = homeMatches.filter((m) => m.result === "W").length;
  const awayWins  = awayMatches.filter((m) => m.result === "W").length;

  return {
    teamId,
    results,
    matches,
    wins, draws, losses,
    points:      pts,
    maxPoints:   maxPts,
    formRating,
    avgGoalsFor:     avgGF,
    avgGoalsAgainst: avgGA,
    cleanSheets,
    failedToScore,
    bttsCount:   btts,
    bttsPct:     matches.length ? +((btts / matches.length) * 100).toFixed(1) : 0,
    streak,
    momentum,
    homeRecord:  { played: homeMatches.length, wins: homeWins },
    awayRecord:  { played: awayMatches.length, wins: awayWins },
    eloRating:   rating.elo,
    tier:        rating.tier,
  };
}

/** Side-by-side comparison of two teams' form */
export function compareForm(teamAId, teamBId, count = 10) {
  const a = analyseForm(teamAId, count);
  const b = analyseForm(teamBId, count);
  const formEdge =
    a.formRating > b.formRating + 1.0 ? "A" :
    b.formRating > a.formRating + 1.0 ? "B" : "even";
  const momentumEdge =
    a.momentum > b.momentum + 15 ? "A" :
    b.momentum > a.momentum + 15 ? "B" : "even";
  return { a, b, formEdge, momentumEdge };
}
