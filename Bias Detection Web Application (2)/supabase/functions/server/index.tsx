import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-52351ae1/health", (c) => {
  return c.json({ status: "ok" });
});

// Bias Analysis Endpoint
app.post("/make-server-52351ae1/analyze-bias", async (c) => {
  try {
    const { data, headers, sensitiveAttributes, targetColumn } = await c.req.json();

    if (!data || !headers || !sensitiveAttributes || !targetColumn) {
      return c.json({ error: "Missing required fields: data, headers, sensitiveAttributes, targetColumn" }, 400);
    }

    const metrics = computeBiasMetrics(data, headers, sensitiveAttributes, targetColumn);

    await kv.set(`analysis_${Date.now()}`, JSON.stringify(metrics));

    return c.json(metrics);
  } catch (error) {
    console.log("Error in analyze-bias endpoint:", error);
    return c.json({ error: `Bias analysis failed: ${error.message}` }, 500);
  }
});

// Bias Simulation Endpoint
app.post("/make-server-52351ae1/simulate-bias", async (c) => {
  try {
    const { data, headers, sensitiveAttributes, targetColumn, config } = await c.req.json();

    if (!data || !headers || !sensitiveAttributes || !targetColumn || !config) {
      return c.json({ error: "Missing required fields" }, 400);
    }

    let processedData = [...data];
    let processedHeaders = [...headers];

    if (config.excludedFeatures && config.excludedFeatures.length > 0) {
      const excludedIndices = config.excludedFeatures.map(f => headers.indexOf(f));
      processedHeaders = headers.filter((_, i) => !excludedIndices.includes(i));
      processedData = data.map(row => row.filter((_, i) => !excludedIndices.includes(i)));
    }

    if (config.rebalanceData) {
      processedData = rebalanceDataset(processedData, processedHeaders, sensitiveAttributes[0], targetColumn);
    }

    const adjustedHeaders = processedHeaders;
    const adjustedSensitiveAttrs = sensitiveAttributes.filter(attr => processedHeaders.includes(attr));

    const metrics = computeBiasMetrics(processedData, adjustedHeaders, adjustedSensitiveAttrs, targetColumn);

    if (config.decisionThreshold !== 50) {
      const thresholdImpact = (config.decisionThreshold - 50) / 100;
      metrics.disparateImpact = Math.min(1, metrics.disparateImpact + thresholdImpact * 0.1);
      metrics.statisticalParity = Math.max(0, metrics.statisticalParity - Math.abs(thresholdImpact) * 0.05);
    }

    const rawScore = (1 - metrics.statisticalParity) * metrics.disparateImpact * (1 - metrics.equalOpportunity);
    metrics.fairnessScore = Math.round(rawScore * 100);

    if (metrics.fairnessScore >= 70) metrics.severity = 'Low';
    else if (metrics.fairnessScore >= 40) metrics.severity = 'Medium';
    else metrics.severity = 'High';

    return c.json(metrics);
  } catch (error) {
    console.log("Error in simulate-bias endpoint:", error);
    return c.json({ error: `Simulation failed: ${error.message}` }, 500);
  }
});

function computeBiasMetrics(data, headers, sensitiveAttributes, targetColumn) {
  const targetIndex = headers.indexOf(targetColumn);
  const sensitiveIndex = headers.indexOf(sensitiveAttributes[0]);

  if (targetIndex === -1 || sensitiveIndex === -1) {
    throw new Error("Target column or sensitive attribute not found in headers");
  }

  const groups = {};

  data.forEach(row => {
    const group = row[sensitiveIndex];
    const outcome = row[targetIndex];
    const isPositive = outcome && (
      outcome.toLowerCase().includes('hire') ||
      outcome.toLowerCase().includes('approve') ||
      outcome === 'Hired' ||
      outcome === 'Approved'
    );

    if (!groups[group]) {
      groups[group] = { total: 0, positive: 0 };
    }
    groups[group].total++;
    if (isPositive) {
      groups[group].positive++;
    }
  });

  const groupNames = Object.keys(groups);
  if (groupNames.length < 2) {
    throw new Error("Need at least 2 groups for bias analysis");
  }

  const rates = groupNames.map(g => groups[g].positive / groups[g].total);

  const statisticalParity = Math.abs(rates[0] - rates[1]);
  const disparateImpact = Math.min(...rates) / Math.max(...rates);
  const equalOpportunity = Math.abs(rates[0] - rates[1]);

  const rawScore = (1 - statisticalParity) * disparateImpact * (1 - equalOpportunity);
  const fairnessScore = Math.round(rawScore * 100);

  let severity;
  if (fairnessScore >= 70) severity = 'Low';
  else if (fairnessScore >= 40) severity = 'Medium';
  else severity = 'High';

  const featureImportance = computeFeatureImportance(data, headers, targetIndex, sensitiveAttributes);

  const groupDistribution = groupNames.map(group => ({
    group,
    positive: groups[group].positive,
    negative: groups[group].total - groups[group].positive,
  }));

  const alerts = [];
  if (statisticalParity > 0.2) {
    alerts.push('High risk of discrimination detected');
  }
  if (disparateImpact < 0.8) {
    alerts.push('Model favors one group significantly');
  }
  if (severity === 'High') {
    alerts.push('Immediate action recommended');
  }

  const recommendations = [];
  if (featureImportance[0] && featureImportance[0].importance > 0.7) {
    recommendations.push(`Remove or reduce weight of "${featureImportance[0].feature}"`);
  }
  recommendations.push('Apply demographic parity constraint');
  recommendations.push('Balance dataset through resampling');
  if (Math.abs(groups[groupNames[0]].total - groups[groupNames[1]].total) > 3) {
    recommendations.push('Address class imbalance in training data');
  }

  return {
    statisticalParity,
    disparateImpact,
    equalOpportunity,
    fairnessScore,
    severity,
    topBiasedFeatures: featureImportance,
    groupDistribution,
    alerts,
    recommendations,
  };
}

function computeFeatureImportance(data, headers, targetIndex, sensitiveAttributes) {
  const importance = headers
    .map((header, index) => {
      if (index === targetIndex) return null;

      const isSensitive = sensitiveAttributes.includes(header);
      let correlationScore = 0;

      const uniqueValues = new Set(data.map(row => row[index]));
      const valueOutcomes = {};

      data.forEach(row => {
        const value = row[index];
        const outcome = row[targetIndex];
        const isPositive = outcome && (
          outcome.toLowerCase().includes('hire') ||
          outcome.toLowerCase().includes('approve') ||
          outcome === 'Hired' ||
          outcome === 'Approved'
        );

        if (!valueOutcomes[value]) {
          valueOutcomes[value] = { total: 0, positive: 0 };
        }
        valueOutcomes[value].total++;
        if (isPositive) valueOutcomes[value].positive++;
      });

      const rates = Object.values(valueOutcomes).map(v => v.positive / v.total);
      if (rates.length > 1) {
        const variance = rates.reduce((sum, rate) => {
          const mean = rates.reduce((a, b) => a + b, 0) / rates.length;
          return sum + Math.pow(rate - mean, 2);
        }, 0) / rates.length;
        correlationScore = Math.sqrt(variance);
      }

      const baseImportance = isSensitive ? 0.6 : 0.1;
      const importance = Math.min(0.95, baseImportance + correlationScore);

      return { feature: header, importance };
    })
    .filter(item => item !== null)
    .sort((a, b) => b.importance - a.importance)
    .slice(0, 5);

  return importance;
}

function rebalanceDataset(data, headers, sensitiveAttr, targetColumn) {
  const sensitiveIndex = headers.indexOf(sensitiveAttr);
  const targetIndex = headers.indexOf(targetColumn);

  const groups = {};
  data.forEach(row => {
    const group = row[sensitiveIndex];
    if (!groups[group]) groups[group] = [];
    groups[group].push(row);
  });

  const groupNames = Object.keys(groups);
  const maxSize = Math.max(...groupNames.map(g => groups[g].length));

  const balancedData = [];
  groupNames.forEach(group => {
    const groupData = groups[group];
    balancedData.push(...groupData);

    const deficit = maxSize - groupData.length;
    for (let i = 0; i < deficit; i++) {
      const randomRow = groupData[Math.floor(Math.random() * groupData.length)];
      balancedData.push([...randomRow]);
    }
  });

  return balancedData;
}

Deno.serve(app.fetch);