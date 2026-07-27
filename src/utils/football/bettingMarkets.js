/**
 * bettingMarkets.js — Bokamoso LottoVision v1.4.0
 * Statistical market estimates derived from xG, form, and H2H.
 * ─────────────────────────────────────────────────────────────
 * DISCLAIMER: These are statistical estimates for entertainment
 * purposes only — not betting advice. All figures are derived
 * from historical patterns and expected goals models.
 */

const clamp = (v, lo = 5, hi = 95) => Math.min(hi, Math.max(lo, v));
const blend  = (a, b, w = 0.5) => a * w + b * (1 - w);

/**
 * computeMarkets({ xG_A, xG_B, formA, formB, h2h })
 * Returns probability estimates (%) for common football markets.
 */
export function computeMarkets({ xG_A, xG_B, formA, formB, h2h }) {
  const totalXG = xG_A + xG_B;

  // ── BTTS ─────────────────────────────────────────────────
  // Prob both score = (1 - P(A scores 0)) × (1 - P(B scores 0))
  // P(score 0) ≈ e^-xG
  const pA_scores = 1 - Math.exp(-xG_A);
  const pB_scores = 1 - Math.exp(-xG_B);
  const btts_xg   = pA_scores * pB_scores * 100;
  const btts_form = formA && formB ? blend(formA.bttsPct ?? 50, formB.bttsPct ?? 50) : btts_xg;
  const btts_h2h  = h2h ? h2h.bttsPct : btts_xg;
  const btts = clamp(+(blend(btts_xg, blend(btts_form, btts_h2h, 0.5), 0.5)).toFixed(1));

  // ── Over/Under goals ─────────────────────────────────────
  // Using Poisson CDF approximation for total goals
  const poissonCDF = (lambda, k) => {
    let p = 0;
    let term = Math.exp(-lambda);
    for (let i = 0; i <= k; i++) {
      p += term;
      term *= lambda / (i + 1);
    }
    return p;
  };

  const over15_xg  = clamp(+((1 - poissonCDF(totalXG, 1)) * 100).toFixed(1));
  const over25_xg  = clamp(+((1 - poissonCDF(totalXG, 2)) * 100).toFixed(1));
  const over35_xg  = clamp(+((1 - poissonCDF(totalXG, 3)) * 100).toFixed(1));
  const over45_xg  = clamp(+((1 - poissonCDF(totalXG, 4)) * 100).toFixed(1));

  const over25_h2h = h2h ? h2h.over25Pct : over25_xg;
  const over15_h2h = h2h ? h2h.over15Pct : over15_xg;

  const over25 = clamp(+(blend(over25_xg, over25_h2h, 0.6)).toFixed(1));
  const over15 = clamp(+(blend(over15_xg, over15_h2h, 0.6)).toFixed(1));

  // ── Clean sheets ─────────────────────────────────────────
  const csA = clamp(+(Math.exp(-xG_B) * 100).toFixed(1));  // A keeps clean sheet
  const csB = clamp(+(Math.exp(-xG_A) * 100).toFixed(1));  // B keeps clean sheet

  const csA_form = formA ? clamp(+(formA.cleanSheets / Math.max(formA.matches?.length ?? 10, 1) * 100).toFixed(1)) : csA;
  const csB_form = formB ? clamp(+(formB.cleanSheets / Math.max(formB.matches?.length ?? 10, 1) * 100).toFixed(1)) : csB;

  const cleanSheetA = clamp(+(blend(csA, csA_form, 0.6)).toFixed(1));
  const cleanSheetB = clamp(+(blend(csB, csB_form, 0.6)).toFixed(1));

  // ── Draw no bet & asian line ──────────────────────────────
  // Half-time / Full-time market approximations
  const htftHome = clamp(+(30 + (xG_A - xG_B) * 8).toFixed(1));
  const htftDraw = clamp(+(28 - Math.abs(xG_A - xG_B) * 4).toFixed(1));
  const htftAway = clamp(+(100 - htftHome - htftDraw).toFixed(1));

  // ── Expected goals display ────────────────────────────────
  const totalGoalsLine = totalXG > 2.5 ? "Over 2.5" : totalXG > 1.5 ? "Over 1.5" : "Under 1.5";

  return {
    btts,
    notBtts:     clamp(+(100 - btts).toFixed(1)),
    over45:      over45_xg,
    over35:      over35_xg,
    over25,
    under25:     clamp(+(100 - over25).toFixed(1)),
    over15,
    under15:     clamp(+(100 - over15).toFixed(1)),
    cleanSheetA,
    cleanSheetB,
    htft:        { home: htftHome, draw: htftDraw, away: htftAway },
    totalXG:     +totalXG.toFixed(2),
    totalGoalsLine,
    xG_A, xG_B,
  };
}

/** Format a market probability as a confidence label */
export function marketLabel(pct) {
  if (pct >= 70) return { label: "Likely",        color: "#4ade80" };
  if (pct >= 55) return { label: "Probable",      color: "#e8b84b" };
  if (pct >= 45) return { label: "Possible",      color: "#fb923c" };
  return              { label: "Unlikely",       color: "#8a9bb8" };
}
