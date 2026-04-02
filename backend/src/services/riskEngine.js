import { zoneRiskMap } from "../store.js";
import { predictRiskScore } from "./MLintegrate.js";

export function calculateRiskAndPremium({ zone, basePremium, weather, traffic, government }) {
  const zoneKey = zone.toLowerCase().replace(/\s+/g, "_");
  const zoneProfile = zoneRiskMap[zoneKey] || { floodProne: false, safeZone: false, baseRisk: 40 };

  let premiumAdjustment = 0;
  const explanationParts = [];
  let riskScore = predictRiskScore({
  weather,
  traffic,
  government,
  zoneBaseRisk: zoneProfile.baseRisk
});

  if (zoneProfile.floodProne) {
    premiumAdjustment += 10;
    riskScore += 15;
    explanationParts.push("Your zone is flood-prone (+Rs.10).");
  }

  if (weather.rainfallMmPerHr > 35) {
    premiumAdjustment += 5;
    riskScore += 10;
    explanationParts.push("High rainfall forecast detected (+Rs.5).");
  }

  if (traffic.deliveryDropPercent > 70) {
    premiumAdjustment += 8;
    riskScore += 12;
    explanationParts.push("Severe delivery density drop detected (+Rs.8).");
  }

  if (government.section144Active || government.nightCurfewActive) {
    premiumAdjustment += 6;
    riskScore += 8;
    explanationParts.push("Government movement restriction risk (+Rs.6).");
  }

  if (zoneProfile.safeZone) {
    premiumAdjustment -= 5;
    riskScore -= 10;
    explanationParts.push("Safe-zone discount applied (-Rs.5).");
  }

  riskScore = Math.max(0, Math.min(100, riskScore));
  const finalWeeklyPremium = Math.max(19, basePremium + premiumAdjustment);

  

  return {
    riskScore,
    finalWeeklyPremium,
    explanation: explanationParts.join(" ") || "Normal operating conditions. Premium unchanged."
  };
}
