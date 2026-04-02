function randomBetween(min, max) {
  return Math.round(Math.random() * (max - min) + min);
}

export function getWeatherSignal(_zone, _lat, _lng) {
  const rainfallMmPerHr = randomBetween(10, 85);
  const consecutiveRainHours = rainfallMmPerHr > 35 ? randomBetween(1, 4) : randomBetween(0, 1);
  return {
    source: "Mock Weather API",
    rainfallMmPerHr,
    consecutiveRainHours
  };
}

export function getTrafficSignal(_zone) {
  const deliveryDropPercent = randomBetween(20, 95);
  const highTraffic = deliveryDropPercent > 55;
  const flooded = deliveryDropPercent > 70 && Math.random() > 0.4;
  return {
    source: "Mock Traffic API",
    traffic: highTraffic ? "high" : "moderate",
    deliveryDropPercent,
    flooded
  };
}

export function getSocialEventSignal(_pincode) {
  const bandhVerified = Math.random() > 0.82;
  return {
    source: "Mock Social Event API",
    bandhVerified,
    socialSeverityIndex: bandhVerified ? Number((1 + Math.random() * 0.3).toFixed(2)) : 1
  };
}

export function getGovernmentAlertSignal(_zone) {
  const section144Active = Math.random() > 0.9;
  const nightCurfewActive = !section144Active && Math.random() > 0.9;
  const active = section144Active || nightCurfewActive;
  return {
    source: "Mock Govt Alert API",
    section144Active,
    nightCurfewActive,
    curfewHours: active ? randomBetween(2, 6) : 0
  };
}
