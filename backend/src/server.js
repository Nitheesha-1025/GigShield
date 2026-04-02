import { predictWeatherDisruption, getUserBaseline, detectClaimAnomaly } from "./services/MLintegrate.js";
import cors from "cors";
import express from "express";
import crypto from "node:crypto";
import { authMiddleware, signToken } from "./auth.js";
import { db, plans } from "./store.js";
import { calculatePayout, evaluateDisruptionScenarios } from "./services/claimEngine.js";
import {
  getGovernmentAlertSignal,
  getSocialEventSignal,
  getTrafficSignal,
  getWeatherSignal
} from "./services/externalApis.js";
import { calculateRiskAndPremium } from "./services/riskEngine.js";

const app = express();
app.use(cors());
app.use(express.json());
const claimCooldownMs = 60 * 60 * 1000;
const userScenarioCooldowns = new Map();

function sanitizeUser(user) {
  const { password, ...safeUser } = user;
  return safeUser;
}

function getUserPolicy(userId) {
  return db.policies.find((policy) => policy.userId === userId) || null;
}

app.post("/api/auth/signup", (req, res) => {
  const { name, email, password, zone, pincode, location, dailyIncome, workingHours } = req.body;
  if (!name || !email || !password || !zone || !pincode || !dailyIncome || !workingHours) {
    return res.status(400).json({ message: "All fields are required." });
  }

  const existing = db.users.find((user) => user.email === email.toLowerCase());
  if (existing) {
    return res.status(409).json({ message: "Email already registered." });
  }

  const user = {
    id: crypto.randomUUID(),
    name,
    email: email.toLowerCase(),
    password,
    zone,
    pincode,
    location: {
      lat: Number(location?.lat || 0),
      lng: Number(location?.lng || 0)
    },
    dailyIncome: Number(dailyIncome),
    workingHours: Number(workingHours),
    createdAt: new Date().toISOString()
  };

  db.users.push(user);
  const token = signToken({ userId: user.id, email: user.email });
  return res.status(201).json({ token, user: sanitizeUser(user) });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(
    (entry) => entry.email === email?.toLowerCase() && entry.password === password
  );

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials." });
  }

  const token = signToken({ userId: user.id, email: user.email });
  return res.json({ token, user: sanitizeUser(user) });
});

app.get("/api/plans", (_req, res) => {
  return res.json(plans);
});

app.post("/api/policy/subscribe", authMiddleware, (req, res) => {
  const { planId } = req.body;
  const plan = plans.find((entry) => entry.id === planId);
  if (!plan) {
    return res.status(404).json({ message: "Plan not found." });
  }

  const existingIndex = db.policies.findIndex((policy) => policy.userId === req.user.userId);
  const policy = {
    userId: req.user.userId,
    planId: plan.id,
    planName: plan.name,
    basePremium: plan.basePremium,
    active: true,
    subscribedAt: new Date().toISOString()
  };

  if (existingIndex >= 0) {
    db.policies[existingIndex] = policy;
  } else {
    db.policies.push(policy);
  }

  return res.json(policy);
});

app.get("/api/profile", authMiddleware, (req, res) => {
  const user = db.users.find((entry) => entry.id === req.user.userId);
  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }
  const baseline = getUserBaseline(user);

return res.json({
  user: sanitizeUser(user),
  policy: getUserPolicy(user.id),
  baseline
});
});

app.get("/api/disruption", authMiddleware, (req, res) => {
  const user = db.users.find((entry) => entry.id === req.user.userId);
  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  const policy = getUserPolicy(user.id);
  const weather = getWeatherSignal(user.zone, user.location?.lat, user.location?.lng);
  const traffic = getTrafficSignal(user.zone);
  const social = getSocialEventSignal(user.pincode);
  const government = getGovernmentAlertSignal(user.zone);
  const forecast = predictWeatherDisruption(weather);

  const disruption = {
    rainfall: weather.rainfallMmPerHr,
    traffic: traffic.traffic,
    curfew: government.section144Active || government.nightCurfewActive
  };
  const risk = calculateRiskAndPremium({
    zone: user.zone,
    basePremium: policy?.basePremium || 29,
    weather,
    traffic,
    government
  });

  const scenarios = evaluateDisruptionScenarios({
    weather,
    traffic,
    social,
    government,
    workingHours: user.workingHours
  });

  const cooldownState = userScenarioCooldowns.get(user.id) || {};
  const newClaims = [];
  for (const scenario of scenarios) {
    const lastTs = cooldownState[scenario.type] || 0;
    const isEligible = Date.now() - lastTs > claimCooldownMs;
    if (!isEligible) continue;

    const hourlyIncome = user.dailyIncome / user.workingHours;
    const payout = calculatePayout(hourlyIncome, scenario.lostHours, scenario.severityFactor);
    const autoClaim = {
      id: crypto.randomUUID(),
      userId: user.id,
      date: new Date().toISOString(),
      disruptionType: scenario.type,
      triggerCondition: scenario.triggerCondition,
      lostHours: scenario.lostHours,
      severityFactor: scenario.severityFactor,
      payout,
      status: Math.random() > 0.5 ? "Approved" : "Processing"
    };
    db.claims.push(autoClaim);
    newClaims.push(autoClaim);
    cooldownState[scenario.type] = Date.now();
  }
  userScenarioCooldowns.set(user.id, cooldownState);

  const autoClaim = newClaims[0] || null;

  return res.json({
    disruption,forecast,
    apiSignals: { weather, traffic, social, government },
    risk,
    activeScenarios: scenarios,
    autoClaims: newClaims,
    autoClaim,
    message: autoClaim
      ? `${autoClaim.disruptionType} detected in ${user.zone}. Rs.${autoClaim.payout} credited.`
      : "No active disruption right now."
  });
});

app.get("/api/claims", authMiddleware, (req, res) => {
  const claims = db.claims
    .filter((entry) => entry.userId === req.user.userId)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  return res.json(claims);
});

app.get("/api/mock-data", (_req, res) => {
  return res.json({
    weather: { rainfallMmPerHr: 65, consecutiveRainHours: 2 },
    traffic: { traffic: "high", deliveryDropPercent: 78, flooded: true },
    social: { bandhVerified: false, socialSeverityIndex: 1 },
    government: { section144Active: false, nightCurfewActive: false, curfewHours: 0 }
  });
});

app.get("/health", (_req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`GigShield backend running on http://localhost:${PORT}`);
});
