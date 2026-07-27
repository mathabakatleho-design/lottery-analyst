/**
 * footballEngine.js — Bokamoso LottoVision v1.4.0
 * Master orchestrator — calls all sub-engines and assembles
 * the complete MatchIntelligenceReport.
 *
 * Sub-engines:
 *   ratingEngine     → ELO ratings, strength, attribute comparison
 *   formEngine       → recent form, streaks, momentum
 *   h2hEngine        → head-to-head record analysis
 *   probabilityEngine→ multi-factor outcome probabilities
 *   scorePredictor   → Poisson-based scoreline grid
 *   bettingMarkets   → BTTS, over/under, clean sheet estimates
 */
import { getRating, TIER_LABELS } from "../../data/teamRatings";

import {
  strengthScore,
  attributeComparison,
  powerIndex,
  eloWinProb,
  expectedScore,
  updateElo
} from "./ratingEngine";
import { analyseForm, compareForm }                 from "./formEngine";
import { analyseH2H, h2hSummaryLine }              from "./h2hEngine";
import { computeOutcomes, toDecimalOdds }           from "./probabilityEngine";
import { topScorelines, predictedScore }            from "./scorePredictor";
import { computeMarkets }                           from "./bettingMarkets";

/** Football confidence index 0–100 */
function footballConfidence({ h2h, formA, formB }) {
  const h2hScore  = Math.min(35, Math.round(((h2h?.total ?? 0) / 20) * 35));
  const formScore = Math.min(35, Math.round(
    (((formA?.matches?.length ?? 0) + (formB?.matches?.length ?? 0)) / 20) * 35
  ));
  const ratingBonus = 30; // always have ELO ratings
  const score = h2hScore + formScore + ratingBonus;

  let label, color, desc;
  if      (score >= 80) { label="High";      color="#4ade80"; desc=`Strong dataset: ${h2h?.total??0} H2H records + full form data.`; }
  else if (score >= 60) { label="Moderate";  color="#e8b84b"; desc=`Adequate data. ELO ratings supplement limited historical records.`; }
  else if (score >= 40) { label="Low";       color="#fb923c"; desc=`Limited H2H history. ELO-based probabilities carry more weight.`; }
  else                  { label="Very Low";  color="#f87171"; desc="Minimal match history. Results are ELO estimates only."; }

  return { score: Math.min(100, score), label, color, desc };
}

/** Strategy recommendation based on all signals */
function buildRecommendation({ outcomes, formA, formB, h2h, markets, teamA, teamB, powerIdx }) {
  const { homeWin, draw, awayWin, mostLikely } = outcomes;
  const formEdge = formA && formB
    ? (formA.formRating > formB.formRating + 1.5 ? "A"
       : formB.formRating > formA.formRating + 1.5 ? "B" : "even")
    : "even";

  let primary, primaryReason, marketTips = [];

  // Outcome recommendation
  if (homeWin >= 55) {
    primary = `${teamA.name} to Win`;
    primaryReason = `${teamA.name} holds a ${homeWin}% probability advantage, backed by ELO superiority${formEdge==="A"?" and stronger current form":""}.`;
  } else if (awayWin >= 50) {
    primary = `${teamB.name} to Win`;
    primaryReason = `${teamB.name} shows a ${awayWin}% probability, reflecting${formEdge==="B"?" better form and":""} a rating edge away from home.`;
  } else {
    primary = "Draw or Both Teams Involved";
    primaryReason = `Neither side dominates strongly. Draw probability (${draw}%) warrants consideration alongside double-chance options.`;
  }

  // Market tips
  if (markets.btts >= 60)   marketTips.push({ market:"BTTS Yes",   pct: markets.btts,    reason:`Both teams average more than 1 goal per game recently. xG supports ${markets.xG_A} + ${markets.xG_B}.` });
  if (markets.over25 >= 60) marketTips.push({ market:"Over 2.5 Goals", pct: markets.over25, reason:`Total xG of ${markets.totalXG} and ${h2h ? h2h.over25Pct+"% H2H rate" : "form data"} supports a high-scoring fixture.` });
  if (markets.under25 >= 60)marketTips.push({ market:"Under 2.5 Goals", pct: markets.under25, reason:`Low xG projection (${markets.totalXG} combined) and defensive form suggest a tight game.` });
  if (markets.cleanSheetA >= 45) marketTips.push({ market:`${teamA.name} Clean Sheet`, pct: markets.cleanSheetA, reason:`${teamB.name}'s limited recent attack (xG ${markets.xG_B}) makes a shutout achievable.` });

  return { primary, primaryReason, marketTips };
}

/** Build executive summary paragraph */
function buildSummary({ teamA, teamB, h2h, formA, formB, outcomes, confidence, scorePred }) {
  const h2hLine = h2hSummaryLine(h2h, teamA.name, teamB.name);
  const formLine = formA && formB
    ? `Recent form: ${teamA.name} ${formA.results.slice(-5).join("")} vs ${teamB.name} ${formB.results.slice(-5).join("")}.`
    : "";
  const outcomeLineStr = `The model gives ${teamA.name} a ${outcomes.homeWin}% chance of winning, with a draw at ${outcomes.draw}% and ${teamB.name} at ${outcomes.awayWin}%.`;
  const scoreLine = `Most likely scoreline: ${scorePred.score} (${scorePred.prob}% probability).`;
  const confLine  = `Intelligence Confidence: ${confidence.label} (${confidence.score}/100).`;
  return [h2hLine, formLine, outcomeLineStr, scoreLine, confLine].filter(Boolean).join(" ");
}

/** ── Main export ────────────────────────────────────────────── */
export function generateMatchReport({ teamAId, teamBId, h2hCount = 20, formCount = 10 }) {
  const teamA = getTeam(teamAId);
  const teamB = getTeam(teamBId);
  if (!teamA || !teamB) return null;

  const ratingA = getRating(teamAId);
  const ratingB = getRating(teamBId);

  // Run all engines
  const formA   = analyseForm(teamAId, formCount);
  const formB   = analyseForm(teamBId, formCount);
  const h2h     = analyseH2H(teamAId, teamBId, h2hCount);
  const outcomes= computeOutcomes({ teamAId, teamBId, formA, formB, h2h });
  const odds    = toDecimalOdds(outcomes);
  const { xG_A, xG_B, topScorelines: scorelines, impliedOutcomes } = topScorelines(teamAId, teamBId, formA, formB);
  const scorePred  = predictedScore(teamAId, teamBId, formA, formB);
  const markets    = computeMarkets({ xG_A, xG_B, formA, formB, h2h });
  const attributes = attributeComparison(teamAId, teamBId);
  const powerIdx   = powerIndex(teamAId, teamBId);
  const confidence = footballConfidence({ h2h, formA, formB });
  const formComp   = compareForm(teamAId, teamBId, formCount);
  const recommendation = buildRecommendation({ outcomes, formA, formB, h2h, markets, teamA, teamB, powerIdx });
  const summary    = buildSummary({ teamA, teamB, h2h, formA, formB, outcomes, confidence, scorePred });

  return {
    meta: {
      teamAId, teamBId,
      teamA:  teamA.name,
      teamB:  teamB.name,
      flagA:  teamA.flag,
      flagB:  teamB.flag,
      colorA: teamA.color,
      colorB: teamB.color,
      shortA: teamA.short,
      shortB: teamB.short,
      cityA:  teamA.city,
      cityB:  teamA.city,
      tierA:  TIER_LABELS[ratingA.tier] ?? { label:"Mid", color:"#8a9bb8" },
      tierB:  TIER_LABELS[ratingB.tier] ?? { label:"Mid", color:"#8a9bb8" },
      eloA:   ratingA.elo,
      eloB:   ratingB.elo,
      strengthA: strengthScore(teamAId),
      strengthB: strengthScore(teamBId),
      generatedAt: new Date().toLocaleString("en-GB"),
      version: "1.4.0",
    },
    confidence,
    executiveSummary: summary,
    outcomes,
    odds,
    h2h,
    formA,
    formB,
    formComparison: formComp,
    attributes,
    powerIndex: powerIdx,
    scorePrediction: { ...scorePred, topScorelines: scorelines, impliedOutcomes },
    markets,
    recommendation,
    responsibleNotice: {
      headline: "Statistical Analysis Only — Not Betting Advice",
      body: "All probabilities are statistical estimates from historical data and rating models. Football outcomes are influenced by injuries, tactics, referee decisions, and countless other factors. Past results do not guarantee future outcomes. For entertainment only.",
      helpLine: "National Responsible Gambling Programme (SA): 0800 006 008",
    },
  };
}
