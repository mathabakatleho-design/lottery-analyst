/**
 * scorePredictor.js — Bokamoso LottoVision v1.4.0
 * Poisson-based scoreline prediction model.
 * Computes expected goals (xG) per side and derives a
 * probability grid for each scoreline 0–5 × 0–5.
 */
import { getRating } from "../../data/teamRatings";

const LEAGUE_AVG_HOME = 1.55; // typical home goals per game
const LEAGUE_AVG_AWAY = 1.10; // typical away goals per game

/** Poisson probability P(X = k | lambda) */
function poisson(lambda, k) {
  let p = Math.exp(-lambda);
  for (let i = 1; i <= k; i++) p *= lambda / i;
  return p;
}

/** Expected goals model based on team ratings and form */
export function expectedGoals(teamAId, teamBId, formA, formB) {
  const rA = getRating(teamAId);
  const rB = getRating(teamBId);

  // Attack vs defence matchup ratios
  const attRatioA = rA.attack  / 70;   // 70 = baseline
  const defRatioB = rB.defence / 70;
  const attRatioB = rB.attack  / 70;
  const defRatioA = rA.defence / 70;

  // Form multipliers (form 40–95 mapped to 0.85–1.15)
  const formMultA = 0.85 + ((rA.form - 40) / 55) * 0.30;
  const formMultB = 0.85 + ((rB.form - 40) / 55) * 0.30;

  // Recent form goal averages (if available)
  const avgGF_A = formA?.avgGoalsFor     ?? LEAGUE_AVG_HOME;
  const avgGA_A = formA?.avgGoalsAgainst ?? LEAGUE_AVG_AWAY;
  const avgGF_B = formB?.avgGoalsFor     ?? LEAGUE_AVG_AWAY;
  const avgGA_B = formB?.avgGoalsAgainst ?? LEAGUE_AVG_HOME;

  // xG = league_avg × attack_ratio / defence_ratio × form_mult
  // blended with recent form averages
  const xG_A_model = LEAGUE_AVG_HOME * attRatioA / defRatioB * formMultA;
  const xG_B_model = LEAGUE_AVG_AWAY * attRatioB / defRatioA * formMultB;

  const xG_A = +(xG_A_model * 0.55 + avgGF_A * 0.45).toFixed(2);
  const xG_B = +(xG_B_model * 0.55 + avgGF_B * 0.45).toFixed(2);

  return { xG_A: Math.max(0.3, xG_A), xG_B: Math.max(0.2, xG_B) };
}

/** Full scoreline probability grid (0–5 × 0–5) */
export function scorelineGrid(xG_A, xG_B, maxGoals = 5) {
  const grid = [];
  for (let a = 0; a <= maxGoals; a++) {
    for (let b = 0; b <= maxGoals; b++) {
      grid.push({
        a, b,
        prob: +(poisson(xG_A, a) * poisson(xG_B, b) * 100).toFixed(2),
        score: `${a}–${b}`,
      });
    }
  }
  return grid.sort((x, y) => y.prob - x.prob);
}

/** Top N most likely scorelines */
export function topScorelines(teamAId, teamBId, formA, formB, n = 8) {
  const { xG_A, xG_B } = expectedGoals(teamAId, teamBId, formA, formB);
  const grid = scorelineGrid(xG_A, xG_B);

  // Aggregate outcome probabilities from the grid
  let homeWin = 0, draw = 0, awayWin = 0;
  grid.forEach(({ a, b, prob }) => {
    if (a > b) homeWin += prob;
    else if (a === b) draw += prob;
    else awayWin += prob;
  });

  return {
    xG_A, xG_B,
    topScorelines: grid.slice(0, n),
    impliedOutcomes: {
      homeWin: +homeWin.toFixed(1),
      draw:    +draw.toFixed(1),
      awayWin: +awayWin.toFixed(1),
    },
  };
}

/** Predicted most likely scoreline string */
export function predictedScore(teamAId, teamBId, formA, formB) {
  const { topScorelines: top, xG_A, xG_B } = topScorelines(teamAId, teamBId, formA, formB);
  const best = top[0];
  return {
    score: best?.score ?? "1–1",
    prob:  best?.prob  ?? 0,
    xG_A, xG_B,
  };
}
