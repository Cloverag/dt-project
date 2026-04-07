function processLocalExpenseSignals(payload) {
  const expenses = Array.isArray(payload.expenses) ? payload.expenses : [];
  const sourceId = payload.sourceId || "unknown-source";
  const apiMetadata = payload.apiMetadata || {};
  const totalAmount = expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const averageAmount = expenses.length === 0 ? 0 : totalAmount / expenses.length;
  const highRiskCount = expenses.filter((item) => Number(item.amount || 0) > 5000).length;

  const featureSummary = {
    sampleSize: expenses.length,
    totalAmount,
    averageAmount,
    highRiskCount,
    apiProvider: apiMetadata.provider || "Google API",
    format: apiMetadata.format || "JSON"
  };

  const modelParameters = {
    weightBudgetVariance: Number((averageAmount / 1000).toFixed(2)),
    weightHighRiskFrequency: Number(((highRiskCount || 0) / Math.max(expenses.length || 1, 1)).toFixed(2)),
    bias: expenses.length > 2 ? 0.15 : 0.05
  };

  return {
    sourceId,
    rawDataCentralized: false,
    featureSummary,
    modelParameters,
    privacyNote: "Raw expense records remain local. Only summarized features and parameters are shared."
  };
}

function aggregateUpdates(updates) {
  const validUpdates = Array.isArray(updates) ? updates : [];
  if (validUpdates.length === 0) {
    return {
      updateCount: 0,
      globalModel: {
        weightBudgetVariance: 0,
        weightHighRiskFrequency: 0,
        bias: 0
      }
    };
  }

  const total = validUpdates.reduce(
    (acc, update) => {
      acc.weightBudgetVariance += Number(update.modelParameters.weightBudgetVariance || 0);
      acc.weightHighRiskFrequency += Number(update.modelParameters.weightHighRiskFrequency || 0);
      acc.bias += Number(update.modelParameters.bias || 0);
      return acc;
    },
    { weightBudgetVariance: 0, weightHighRiskFrequency: 0, bias: 0 }
  );

  return {
    updateCount: validUpdates.length,
    globalModel: {
      weightBudgetVariance: Number((total.weightBudgetVariance / validUpdates.length).toFixed(2)),
      weightHighRiskFrequency: Number((total.weightHighRiskFrequency / validUpdates.length).toFixed(2)),
      bias: Number((total.bias / validUpdates.length).toFixed(2))
    },
    sharingPolicy: "Only model updates and summarized outputs are aggregated."
  };
}

module.exports = {
  aggregateUpdates,
  processLocalExpenseSignals
};
