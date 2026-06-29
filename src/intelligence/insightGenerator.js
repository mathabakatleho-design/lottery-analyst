export function generateInsights({
  lottery,
  draws,
  hotNumbers,
  coldNumbers,
  frequency,
  gaps,
  strategy,
  confidence
}) {
  return {
    summary:
      `Analysis of ${draws} historical ${lottery} draws indicates stable number distributions with identifiable frequency trends.`,

    hotInsight:
      `Numbers ${hotNumbers.slice(0, 3).join(", ")} are currently performing above their historical average.`,

    coldInsight:
      `Numbers ${coldNumbers.slice(0, 3).join(", ")} remain overdue relative to recent history.`,

    strategyRecommendation:
      `The ${strategy} strategy currently aligns best with the analysed dataset.`,

    confidenceMessage:
      `The current prediction model achieved a confidence score of ${confidence}%.`
  };
}