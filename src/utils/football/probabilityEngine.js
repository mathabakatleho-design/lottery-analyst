/**
 * probabilityEngine.js — Bokamoso LottoVision v1.4.0
 * Multi-factor outcome probability model combining:
 *   - ELO ratings (45%)
 *   - Recent form (30%)
 *   - H2H record (25%)
 * All probabilities normalised to sum to 1.00.
 */
import { eloWinProb } from "./ratingEngine";

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const norm  = (pA, pD, pB) => { const s = pA + pD + pB; return [pA/s, pD/s, pB/s]; };

/**
 * computeOutcomes({ teamAId, teamBId, formA, formB, h2h })
 * Returns { homeWin, draw, awayWin, mostLikely, mostLikelyPct }
 * All values are percentages (0–100).
 */
export function computeOutcomes({ teamAId, teamBId, formA, formB, h2h }) {
  // ── Signal 1: ELO (45%) ──────────────────────────────────
  const elo = eloWinProb(teamAId, teamBId);
  let pA_elo = elo.homeWin, pD_elo = elo.draw, pB_elo = elo.awayWin;

  // ── Signal 2: Recent Form (30%) ──────────────────────────
  const maxPts = Math.max(formA?.maxPoints ?? 1, 1);
  const ptA = (formA?.points ?? 0) / maxPts;
  const ptB = (formB?.points ?? 0) / maxPts;
  const sum  = ptA + ptB + 0.001;
  let pA_form = clamp(ptA / sum, 0.05, 0.90);
  let pB_form = clamp(ptB / sum, 0.05, 0.90);
  let pD_form = clamp(1 - pA_form - pB_form, 0.05, 0.45);
  [pA_form, pD_form, pB_form] = norm(pA_form, pD_form, pB_form);

  // ── Signal 3: H2H Record (25%) ───────────────────────────
  let pA_h2h = 0.34, pD_h2h = 0.28, pB_h2h = 0.38;
  if (h2h && h2h.total >= 3) {
    pA_h2h = clamp(h2h.winsA / h2h.total, 0.05, 0.90);
    pD_h2h = clamp(h2h.draws  / h2h.total, 0.05, 0.45);
    pB_h2h = clamp(h2h.winsB  / h2h.total, 0.05, 0.90);
    [pA_h2h, pD_h2h, pB_h2h] = norm(pA_h2h, pD_h2h, pB_h2h);
  }

  // ── Weighted blend ────────────────────────────────────────
  const W_ELO  = 0.45, W_FORM = 0.30, W_H2H = 0.25;
  let pA = W_ELO * pA_elo + W_FORM * pA_form + W_H2H * pA_h2h;
  let pD = W_ELO * pD_elo + W_FORM * pD_form + W_H2H * pD_h2h;
  let pB = W_ELO * pB_elo + W_FORM * pB_form + W_H2H * pB_h2h;

  // Final normalise + clamp extremes
  [pA, pD, pB] = norm(
    clamp(pA, 0.05, 0.92),
    clamp(pD, 0.05, 0.45),
    clamp(pB, 0.05, 0.90)
  );

  const homeWin  = +(pA * 100).toFixed(1);
  const draw     = +(pD * 100).toFixed(1);
  const awayWin  = +(pB * 100).toFixed(1);
  const max      = Math.max(pA, pD, pB);
  const mostLikely =
    max === pA ? "Home Win" : max === pB ? "Away Win" : "Draw";

  return {
    homeWin, draw, awayWin,
    mostLikely,
    mostLikelyPct: +(max * 100).toFixed(1),
    signals: {
      elo:  { homeWin: +(pA_elo*100).toFixed(1), draw: +(pD_elo*100).toFixed(1), awayWin: +(pB_elo*100).toFixed(1) },
      form: { homeWin: +(pA_form*100).toFixed(1),draw: +(pD_form*100).toFixed(1),awayWin: +(pB_form*100).toFixed(1) },
      h2h:  { homeWin: +(pA_h2h*100).toFixed(1), draw: +(pD_h2h*100).toFixed(1),awayWin: +(pB_h2h*100).toFixed(1) },
    },
  };
}

/** Convert outcome probabilities to implied decimal odds */
export function toDecimalOdds(outcomes) {
  const margin = 1.08; // 8% bookmaker margin
  return {
    homeWin: +((1 / (outcomes.homeWin / 100)) * margin).toFixed(2),
    draw:    +((1 / (outcomes.draw    / 100)) * margin).toFixed(2),
    awayWin: +((1 / (outcomes.awayWin / 100)) * margin).toFixed(2),
  };
}
