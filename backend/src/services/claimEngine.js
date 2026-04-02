import { predictSeverity } from "./MLintegrate.js";
export function calculatePayout(hourlyIncome, lostHours, severityFactor) {
  return Math.round(hourlyIncome * lostHours * severityFactor);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function rainSeverityMultiplier(rainfallMmPerHr) {
  if (rainfallMmPerHr <= 35) return 1;
  const normalized = (rainfallMmPerHr - 35) / 50;
  return Number(clamp(1 + normalized * 0.5, 1, 1.5).toFixed(2));
}

function waterloggingMultiplier(deliveryDropPercent) {
  const normalized = clamp((deliveryDropPercent - 70) / 30, 0, 1);
  return Number((1.2 + normalized * 0.6).toFixed(2));
}

function shiftHoursToCover(workingHours, maxHours) {
  return Math.max(1, Math.min(workingHours, maxHours));
}

export function evaluateDisruptionScenarios({ weather, traffic, social, government, workingHours }) {
  const scenarios = [];

  const heavyRainTriggered = weather.rainfallMmPerHr > 35 && weather.consecutiveRainHours >= 2;
  if (heavyRainTriggered) {
    const multiplier = predictSeverity({
  rainfallMmPerHr: weather.rainfallMmPerHr,
  deliveryDropPercent: traffic.deliveryDropPercent,
  curfew: government.section144Active
    });
    const lostHours = shiftHoursToCover(workingHours, weather.consecutiveRainHours);
    scenarios.push({
      type: "Heavy Rain",
      triggerCondition: "Rainfall > 35mm/hr for 2+ consecutive hours during shift",
      severityFactor: multiplier,
      lostHours
    });
  }

  const waterloggingTriggered = weather.rainfallMmPerHr > 35 && traffic.flooded && traffic.deliveryDropPercent > 70;
  if (waterloggingTriggered) {
    const multiplier = waterloggingMultiplier(traffic.deliveryDropPercent);
    const lostHours = shiftHoursToCover(workingHours, 4);
    scenarios.push({
      type: "Waterlogging",
      triggerCondition: "Flooded zone with delivery density drop > 70%",
      severityFactor: multiplier,
      lostHours
    });
  }

  if (social.bandhVerified) {
    const lostHours = shiftHoursToCover(workingHours, 3);
    scenarios.push({
      type: "Local Strike / Bandh",
      triggerCondition: "Verified bandh alert in worker pincode cluster",
      severityFactor: Number(clamp(social.socialSeverityIndex, 1, 1.3).toFixed(2)),
      lostHours
    });
  }

  const curfewActive = government.section144Active || government.nightCurfewActive;
  if (curfewActive) {
    const lostHours = shiftHoursToCover(workingHours, government.curfewHours || 2);
    scenarios.push({
      type: "Curfew / Section 144",
      triggerCondition: "Government movement restriction active in operational zone",
      severityFactor: 1.3,
      lostHours
    });
  }

  return scenarios;
}
