/**
 * ratingEngine.js — Bokamoso LottoVision v1.4.0
 * ELO-based team strength, head-to-head power rating, and
 * expected score differential calculations.
 */
import { getRating } from "../../data/teamRatings";

const ELO_K = 32;
const HOME_ADVANTAGE = 80; // ELO points added for home side

/** Expected score for teamA vs teamB given ELO ratings */
export function expectedScore(eloA, eloB) {
  return 1 / (1 + Math.pow(10, (eloB - eloA) / 400));
}

/** ELO win probability for team A playing at home */
export function eloWinProb(teamAId, teamBId, isNeutral = false) {
  const rA = getRating(teamAId);
  const rB = getRating(teamBId);
  const adjA = rA.elo + (isNeutral ? 0 : HOME_ADVANTAGE);
  const eA = expectedScore(adjA, rB.elo);
  const eD = 0.28 * Math.min(eA, 1 - eA) + 0.05; // draw probability
  const eB = Math.max(0, 1 - eA - eD);
  return {
    homeWin: +Math.min(0.92, Math.max(0.05, eA)).toFixed(4),
    draw:    +Math.min(0.45, Math.max(0.05, eD)).toFixed(4),
    awayWin: +Math.min(0.90, Math.max(0.05, eB)).toFixed(4),
  };
}

/** Composite strength score 0–100 based on weighted attributes */
export function strengthScore(teamId) {
  const r = getRating(teamId);
  return Math.round(
    r.attack  * 0.30 +
    r.defence * 0.28 +
    r.midfield* 0.22 +
    r.form    * 0.12 +
    r.home    * 0.08
  );
}

/** Returns attribute comparison object for radar chart */
export function attributeComparison(teamAId, teamBId) {
  const rA = getRating(teamAId);
  const rB = getRating(teamBId);
  const attrs = ["attack","defence","midfield","home","form"];
  return attrs.map((attr) => ({
    attr,
    label: attr.charAt(0).toUpperCase() + attr.slice(1),
    a:     rA[attr],
    b:     rB[attr],
    diff:  rA[attr] - rB[attr],
  }));
}

/** Power index — weighted ELO adjusted for attribute gaps */
export function powerIndex(teamAId, teamBId) {
  const rA = getRating(teamAId);
  const rB = getRating(teamBId);
  const eloDiff   = (rA.elo - rB.elo) / 10;
  const attDiff   = rA.attack   - rB.attack;
  const defDiff   = rA.defence  - rB.defence;
  const midDiff   = rA.midfield - rB.midfield;
  const formDiff  = rA.form     - rB.form;
  const composite = eloDiff * 0.45 + attDiff * 0.22 + defDiff * 0.18 + midDiff * 0.1 + formDiff * 0.05;
  return { composite: +composite.toFixed(1), favours: composite > 2 ? "A" : composite < -2 ? "B" : "even" };
}

/** Updated ELO after a match result */
export function updateElo(winnerElo, loserElo, isDraw = false) {
  const exp = expectedScore(winnerElo, loserElo);
  const actual = isDraw ? 0.5 : 1;
  return {
    winner: Math.round(winnerElo + ELO_K * (actual - exp)),
    loser:  Math.round(loserElo  + ELO_K * ((1 - actual) - (1 - exp))),
  };
}
