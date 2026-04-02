// Simulated ML models (can later replace with Python APIs)

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

/**
 * M1: Risk Scoring Engine (XGBoost style)
 */
export function predictRiskScore({ weather, traffic, government, zoneBaseRisk }) {
  let score = zoneBaseRisk;

  if (weather.rainfallMmPerHr > 35) score += 15;
  if (traffic.deliveryDropPercent > 70) score += 12;
  if (government.section144Active) score += 10;

  return clamp(Math.round(score), 0, 100);
}

/**
 * M2: Weather Forecast (LSTM style)
 */
export function predictWeatherDisruption(weather) {
  const prob = clamp(weather.rainfallMmPerHr / 100, 0, 1);

  return {
    next7Days: Array.from({ length: 7 }, (_, i) => ({
      day: i + 1,
      disruptionProbability: Number((prob * (1 + i * 0.05)).toFixed(2))
    }))
  };
}

/**
 * M3: Severity Multiplier (Random Forest style)
 */
export function predictSeverity(event) {
  let base = 1.0;

  if (event.rainfallMmPerHr > 50) base += 0.3;
  if (event.deliveryDropPercent > 75) base += 0.2;
  if (event.curfew) base += 0.3;

  return clamp(Number(base.toFixed(2)), 1.0, 1.8);
}

/**
 * M4: Behavioral Baseline (GMM style)
 */
export function getUserBaseline(user) {
  return {
    avgWorkingHours: user.workingHours,
    avgIncome: user.dailyIncome,
    variance: 0.1 // simulated
  };
}

/**
 * M5: Anomaly Detection (Isolation Forest style)
 */
export function detectClaimAnomaly(claim) {
  const score = Math.random(); // simulate anomaly score

  return {
    anomalyScore: Number(score.toFixed(2)),
    isAnomalous: score > 0.7
  };
}