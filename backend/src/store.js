export const db = {
  users: [],
  policies: [],
  claims: []
};

export const plans = [
  { id: "basic", name: "Basic", basePremium: 29, coverage: "Rain-only basic protection" },
  { id: "standard", name: "Standard", basePremium: 49, coverage: "Rain + traffic protection" },
  { id: "pro", name: "Pro", basePremium: 79, coverage: "All disruption full protection" }
];

export const zoneRiskMap = {
  adyar: { floodProne: true, safeZone: false, baseRisk: 70 },
  anna_nagar: { floodProne: false, safeZone: true, baseRisk: 30 },
  velachery: { floodProne: true, safeZone: false, baseRisk: 75 },
  t_nagar: { floodProne: false, safeZone: false, baseRisk: 45 },
  porur: { floodProne: false, safeZone: true, baseRisk: 25 }
};
