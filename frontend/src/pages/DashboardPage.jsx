import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { request } from "../api";
import Layout from "../components/Layout";

function DashboardHome({ profile, policy, risk, disruption, activeScenarios, loading }) {
  return (
    <div className="space-y-4">
      <p className="text-slate-500 -mt-2">Welcome back, {profile?.name || "Partner"}. Here's your shift overview.</p>
      {!!activeScenarios.length && (
        <div className="card border-red-200 bg-red-50">
          <p className="font-semibold text-red-600">Heavy Rain Detected</p>
          <p className="text-red-500 text-sm">
            Current rainfall is {disruption?.rainfall}mm. Delivery operations may be affected.
          </p>
        </div>
      )}
      <div className="grid lg:grid-cols-4 gap-4">
        <div className="card bg-gradient-to-r from-brand-500 to-brand-700 text-white">
          <p className="text-sm text-brand-100">Weekly Earnings</p>
          <h3 className="font-bold text-4xl">Rs.{Math.round((profile?.dailyIncome || 0) * 7)}</h3>
          <p className="text-xs text-brand-100">+12% from last week</p>
        </div>
        <div className="card">
          <p className="text-slate-500 text-sm">Active Insurance</p>
          <h3 className="font-semibold text-3xl">{policy?.planName || "Basic"}</h3>
          <p className="text-sm text-slate-500">Upto Rs.{(policy?.basePremium || 49) * 60} coverage</p>
        </div>
        <div className="card">
          <p className="text-slate-500 text-sm">Risk Score</p>
          <h3 className="font-semibold text-3xl">{((risk?.riskScore || 0) / 100).toFixed(2)}</h3>
          <div className="mt-3 h-2 bg-slate-100 rounded-full">
            <div className="h-2 bg-gradient-to-r from-brand-500 to-red-500 rounded-full" style={{ width: `${risk?.riskScore || 0}%` }} />
          </div>
        </div>
        <div className="card">
          <p className="text-slate-500 text-sm">Delivery Zone</p>
          <h3 className="font-semibold text-3xl">{profile?.zone || "-"}</h3>
          <p className="text-sm text-slate-500">{profile?.workingHours || 0}h avg shift</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card">
          <h3 className="text-3xl font-black">Disruption Monitor Widget</h3>
          <p className="text-sm text-slate-500 mb-3">Real-time environmental & social signals</p>
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-slate-50 border flex justify-between">
              <div>
                <p className="font-semibold">Rainfall Level</p>
                <p className="text-sm text-slate-500">{disruption?.rainfall ?? 0} mm detected</p>
              </div>
              <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-600 h-fit">Alert</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border flex justify-between">
              <div>
                <p className="font-semibold">Traffic Congestion</p>
                <p className="text-sm text-slate-500">{disruption?.traffic || "-"} density in {profile?.zone}</p>
              </div>
              <span className="text-xs px-2 py-1 rounded-full bg-orange-100 text-orange-600 h-fit">High</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border flex justify-between">
              <div>
                <p className="font-semibold">Claim Automation</p>
                <p className="text-sm text-slate-500">{loading ? "Checking..." : "Synced"}</p>
              </div>
              <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-600 h-fit">Live</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-3xl font-black">AI Risk Analysis</h3>
          <p className="text-sm text-slate-500 mb-3">Predictive impact on daily earnings</p>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1"><span>Rain Risk</span><span className="text-red-500 font-semibold">High</span></div>
              <div className="h-2 bg-slate-100 rounded-full"><div className="h-2 w-[88%] bg-red-500 rounded-full" /></div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1"><span>Traffic Risk</span><span className="text-orange-500 font-semibold">Medium</span></div>
              <div className="h-2 bg-slate-100 rounded-full"><div className="h-2 w-[58%] bg-orange-500 rounded-full" /></div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1"><span>Curfew Risk</span><span className="text-green-500 font-semibold">Low</span></div>
              <div className="h-2 bg-slate-100 rounded-full"><div className="h-2 w-[24%] bg-green-500 rounded-full" /></div>
            </div>
          </div>
          <p className="text-sm text-slate-500 mt-3">{risk?.explanation || "Model is collecting signal telemetry."}</p>
        </div>
      </div>
    </div>
  );
}

function PlansPage({ plans, selectedPlan, subscribe }) {
  const planMeta = {
    basic: { coverage: 1500, features: ["Rain disruption protection", "Auto payout trigger", "Basic dashboard access"] },
    standard: { coverage: 3000, features: ["Rain disruption protection", "Traffic disruption protection", "Curfew disruption protection", "AI risk prediction", "Faster claim processing"] },
    pro: { coverage: 5000, features: ["All Premium features", "Fraud detection protection", "Priority claim payouts", "Advanced risk analytics"] }
  };
  return (
    <div className="space-y-6">
      <p className="text-slate-500 text-center">Choose the coverage that fits your needs.</p>
      <div className="grid lg:grid-cols-3 gap-4">
      {plans.map((plan) => (
        <div key={plan.id} className={`card p-6 ${selectedPlan === plan.id ? "border-brand-300 shadow-lg" : ""}`}>
          {plan.id === "standard" && <p className="text-xs bg-brand-500 text-white w-fit px-3 py-1 rounded-full mx-auto -mt-10 mb-3">Recommended</p>}
          <h3 className="font-black text-4xl text-center">{plan.name} Plan</h3>
          <p className="my-2 text-center text-5xl font-black">Rs.{plan.basePremium}<span className="text-lg text-slate-500 font-medium"> / week</span></p>
          <p className="text-sm text-brand-600 text-center mb-4">Up to Rs.{planMeta[plan.id]?.coverage} coverage</p>
          <div className="space-y-2 mb-4">
            {(planMeta[plan.id]?.features || []).map((item) => (
              <p key={item} className="text-sm text-slate-600">- {item}</p>
            ))}
          </div>
          <button className={`mt-3 w-full rounded-xl py-2 ${selectedPlan === plan.id ? "bg-slate-100 text-slate-500" : "btn-primary"}`} onClick={() => subscribe(plan.id)}>
            {selectedPlan === plan.id ? "Current Plan" : "Subscribe"}
          </button>
        </div>
      ))}
      </div>
      <div className="card">
        <p className="font-semibold">How does parametric insurance work?</p>
        <p className="text-sm text-slate-500">
          Unlike traditional insurance, you don't need to prove damage. If a predefined disruption event occurs, payout is triggered automatically to your wallet.
        </p>
      </div>
    </div>
  );
}

function DisruptionPage({ disruption, apiSignals }) {
  return (
    <div className="space-y-4">
      <p className="text-slate-500 -mt-2">Live telemetry for your delivery zone</p>
      <div className="card border-red-200 bg-red-50">
        <p className="font-semibold text-red-600">Insurance Trigger Activated</p>
        <p className="text-sm text-red-500">
          Heavy Rain ({disruption?.rainfall || 0}mm) exceeding policy threshold. Auto claim processing initialized.
        </p>
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="card lg:col-span-2">
          <div className="flex justify-between">
            <div>
              <p className="font-semibold text-2xl">Weather Monitoring</p>
              <p className="text-sm text-slate-500">Real-time precipitation metrics</p>
            </div>
            <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-600 h-fit">Status: Alert</span>
          </div>
          <div className="grid md:grid-cols-2 gap-3 mt-4">
            <div className="p-4 bg-slate-50 rounded-xl border">
              <p className="text-sm text-slate-500">Current Rainfall</p>
              <p className="text-5xl font-black text-red-500">{disruption?.rainfall || 0}<span className="text-xl text-slate-600"> mm</span></p>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border">
              <p className="text-sm text-slate-500">Trigger Threshold</p>
              <p className="text-5xl font-black">50<span className="text-xl text-slate-600"> mm</span></p>
            </div>
          </div>
          <div className="mt-4">
            <div className="h-2 rounded-full bg-slate-100">
              <div className="h-2 rounded-full bg-red-500" style={{ width: `${Math.min(100, ((disruption?.rainfall || 0) / 80) * 100)}%` }} />
            </div>
            <p className="text-xs text-right text-red-500 mt-1">Threshold: 50mm</p>
          </div>
        </div>
        <div className="space-y-4">
          <div className="card">
            <p className="font-semibold text-2xl">Traffic Monitoring</p>
            <p className="text-sm text-slate-500">Density level</p>
            <p className="text-4xl font-black text-orange-500 mt-2">{disruption?.traffic || "-"}</p>
          </div>
          <div className="card">
            <p className="font-semibold text-2xl">Curfew Monitoring</p>
            <p className="text-sm text-slate-500">Status</p>
            <p className="text-4xl font-black text-green-500 mt-2">{disruption?.curfew ? "Active" : "None"}</p>
            <p className="text-xs text-slate-500 mt-2">Rain streak: {apiSignals?.weather?.consecutiveRainHours || 0} hrs</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ClaimsPage({ claims }) {
  return (
    <div className="space-y-4">
      <p className="text-slate-500 -mt-2">Track your previous parametric payouts.</p>
      <div className="card overflow-auto">
      <table className="w-full text-sm min-w-[700px]">
        <thead>
          <tr className="text-left text-slate-500">
            <th className="py-2">Date</th>
            <th>Type</th>
            <th>Hours Lost</th>
            <th>Severity</th>
            <th>Compensation</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {claims.map((claim) => (
            <tr key={claim.id} className="border-t">
              <td className="py-2">{new Date(claim.date).toLocaleString()}</td>
              <td>{claim.disruptionType}</td>
              <td>{claim.lostHours}</td>
              <td>{claim.severityFactor}x</td>
              <td>Rs.{claim.payout}</td>
              <td><span className={`text-xs px-2 py-1 rounded-full ${claim.status === "Approved" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-700"}`}>{claim.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
      {!claims.length && <p className="text-sm text-slate-500 mt-2">No claims yet.</p>}
      </div>
    </div>
  );
}

function ProfilePage({ profile, policy }) {
  return (
    <div className="grid lg:grid-cols-3 gap-4">
      <div className="card p-0 overflow-hidden">
        <div className="h-20 bg-gradient-to-r from-brand-500 to-brand-300" />
        <div className="p-5 -mt-10 text-center">
          <div className="h-20 w-20 rounded-full bg-brand-500 border-4 border-white text-white grid place-items-center mx-auto text-3xl font-bold">
            {profile?.name?.[0] || "R"}
          </div>
          <p className="text-3xl font-black mt-2">{profile?.name}</p>
          <p className="text-slate-500">{policy?.planName || "Basic"} Partner</p>
        </div>
      </div>
      <div className="lg:col-span-2 space-y-4">
        <div className="card">
          <div className="grid md:grid-cols-2 gap-3">
            <input className="input" value={profile?.name || ""} readOnly />
            <input className="input" value={profile?.email || ""} readOnly />
            <input className="input" value={profile?.zone || ""} readOnly />
            <input className="input" value={profile?.pincode || ""} readOnly />
            <input className="input" value={`Rs.${profile?.dailyIncome || 0}`} readOnly />
            <input className="input" value={`${profile?.workingHours || 0} hrs`} readOnly />
          </div>
        </div>
        <div className="card">
          <p className="font-semibold">Security</p>
          <button className="mt-3 px-4 py-2 rounded-lg border text-sm">Change Password</button>
        </div>
      </div>
    </div>
  );
}

function NotificationsPage() {
  const items = [
    { title: "Heavy Rain Alert", body: "Heavy rain detected in your zone. Parametric triggers are active.", when: "10 mins ago" },
    { title: "Insurance claim approved", body: "Your claim has been approved. Rs.448 is processing.", when: "2 hours ago" },
    { title: "Subscription renewal reminder", body: "Your premium plan will auto-renew in 2 days.", when: "1 day ago" }
  ];
  return (
    <div className="space-y-4">
      <p className="text-slate-500 -mt-2">Stay updated on alerts and claims.</p>
      <div className="card divide-y">
        {items.map((item) => (
          <div key={item.title} className="py-3 flex justify-between gap-4">
            <div>
              <p className="font-semibold">{item.title}</p>
              <p className="text-sm text-slate-500">{item.body}</p>
            </div>
            <p className="text-xs text-slate-400 whitespace-nowrap">{item.when}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function SettingsPage() {
  return (
    <div className="space-y-4">
      <p className="text-slate-500 -mt-2">Manage your app preferences.</p>
      <div className="card space-y-3">
        <p className="font-semibold">Notifications</p>
        <label className="flex justify-between"><span>Push notifications</span><input type="checkbox" checked readOnly /></label>
        <label className="flex justify-between"><span>SMS alerts</span><input type="checkbox" checked readOnly /></label>
        <label className="flex justify-between"><span>Email updates</span><input type="checkbox" readOnly /></label>
      </div>
      <div className="card space-y-3">
        <p className="font-semibold">Auto-triggers</p>
        <label className="flex justify-between"><span>Auto-claim on heavy rain</span><input type="checkbox" checked readOnly /></label>
        <label className="flex justify-between"><span>Auto-renew subscription</span><input type="checkbox" checked readOnly /></label>
      </div>
      <div className="flex justify-end">
        <button className="btn-primary">Save Preferences</button>
      </div>
    </div>
  );
}

function PayoutPage({ profile, activeScenarios }) {
  const hourly = Math.round((profile?.dailyIncome || 0) / Math.max(1, profile?.workingHours || 1));
  const selected = activeScenarios[0];
  const hours = selected?.lostHours || 4;
  const factor = selected?.severityFactor || 1;
  const total = Math.round(hourly * hours * factor);
  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="card space-y-3">
        <p className="font-semibold">Parameters</p>
        <input className="input" value={hourly} readOnly />
        <input className="input" value={hours} readOnly />
        <input className="input" value={selected?.type || "Heavy Rain"} readOnly />
        <input className="input" value={factor} readOnly />
      </div>
      <div className="card bg-gradient-to-br from-slate-900 to-brand-900 text-white">
        <p className="text-slate-300">Estimated Compensation</p>
        <h3 className="text-6xl font-black mt-2">Rs {total}</h3>
        <div className="bg-white/10 rounded-xl p-3 mt-4 text-sm">
          <p>Payout = Hourly ({hourly}) x Hours ({hours}) x Severity ({factor})</p>
        </div>
        <button className="mt-4 w-full rounded-xl py-3 bg-brand-500 hover:bg-brand-700">Trigger Claim</button>
      </div>
    </div>
  );
}

export default function DashboardPage({ session, onLogout }) {
  const token = session?.token;
  const [profile, setProfile] = useState(null);
  const [policy, setPolicy] = useState(null);
  const [plans, setPlans] = useState([]);
  const [claims, setClaims] = useState([]);
  const [disruption, setDisruption] = useState(null);
  const [apiSignals, setApiSignals] = useState(null);
  const [activeScenarios, setActiveScenarios] = useState([]);
  const [risk, setRisk] = useState(null);
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(false);
  const location = useLocation();

  async function refreshCoreData() {
    const [profileData, planData, claimsData] = await Promise.all([
      request("/profile", {}, token),
      request("/plans", {}, token),
      request("/claims", {}, token)
    ]);
    setProfile(profileData.user);
    setPolicy(profileData.policy);
    setPlans(planData);
    setClaims(claimsData);
  }

  async function pollDisruption() {
    setLoading(true);
    try {
      const data = await request("/disruption", {}, token);
      setDisruption(data.disruption);
      setApiSignals(data.apiSignals);
      setActiveScenarios(data.activeScenarios || []);
      setRisk(data.risk);
      if (data.autoClaims?.length) {
        setToast(data.message);
        const claimList = await request("/claims", {}, token);
        setClaims(claimList);
        setTimeout(() => setToast(""), 4500);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshCoreData();
  }, []);

  useEffect(() => {
    pollDisruption();
    const id = setInterval(pollDisruption, 8000);
    return () => clearInterval(id);
  }, []);

  async function subscribe(planId) {
    await request("/policy/subscribe", { method: "POST", body: JSON.stringify({ planId }) }, token);
    await refreshCoreData();
    setToast("Policy subscribed successfully.");
    setTimeout(() => setToast(""), 3000);
  }

  const titleMap = {
    "/": "Dashboard",
    "/plans": "Insurance Plans",
    "/disruption": "Disruption Monitor",
    "/payout": "Dynamic Payout Calculator",
    "/claims": "Claim History",
    "/notifications": "Notifications",
    "/profile": "Profile Settings",
    "/settings": "Settings"
  };

  return (
    <Layout title={titleMap[location.pathname] || "GigShield"} onLogout={onLogout} toast={toast}>
      <Routes>
        <Route
          path="/"
          element={
            <DashboardHome
              profile={profile}
              policy={policy}
              risk={risk}
              disruption={disruption}
              activeScenarios={activeScenarios}
              loading={loading}
            />
          }
        />
        <Route
          path="/plans"
          element={<PlansPage plans={plans} selectedPlan={policy?.planId} subscribe={subscribe} />}
        />
        <Route path="/disruption" element={<DisruptionPage disruption={disruption} apiSignals={apiSignals} />} />
        <Route path="/payout" element={<PayoutPage profile={profile} activeScenarios={activeScenarios} />} />
        <Route path="/claims" element={<ClaimsPage claims={claims} />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/profile" element={<ProfilePage profile={profile} policy={policy} />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
