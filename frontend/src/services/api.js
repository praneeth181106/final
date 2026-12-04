const wait = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

const statusOptions = ["Pending", "Submitted", "Reviewed"];
const severityOptions = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
const locations = ["New York", "Chicago", "Los Angeles", "Houston", "Phoenix"];

let reports = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  transaction_id: `TXN-${1000 + i}`,
  user_id: `USR-${200 + (i % 10)}`,
  amount: Math.round((Math.random() * 6000 + 100) * 100) / 100,
  risk_score: Math.floor(Math.random() * 100),
  status: statusOptions[i % statusOptions.length],
  date: new Date(Date.now() - i * 86400000).toISOString().slice(0, 10),
}));

let transactions = Array.from({ length: 40 }, (_, i) => ({
  txn_id: `LIVE-${10000 + i}`,
  user_id: `USR-${100 + (i % 15)}`,
  amount: Math.round((Math.random() * 9000 + 50) * 100) / 100,
  location: locations[i % locations.length],
  timestamp: new Date(Date.now() - i * 300000).toISOString(),
  risk_score: Math.floor(Math.random() * 100),
}));

let alerts = Array.from({ length: 16 }, (_, i) => ({
  alert_id: `ALT-${500 + i}`,
  transaction_id: `LIVE-${10000 + i}`,
  severity: severityOptions[i % severityOptions.length],
  status: i % 3 === 0 ? "Resolved" : "Active",
  timestamp: new Date(Date.now() - i * 1800000).toISOString(),
}));

const analyticsTrend = Array.from({ length: 12 }, (_, i) => ({
  period: `Day ${i + 1}`,
  transactions: Math.floor(Math.random() * 180) + 80,
  suspicious: Math.floor(Math.random() * 50) + 20,
}));

const defaultSettings = {
  riskThreshold: 70,
  largeTransactionDetection: true,
  locationAnomalyDetection: true,
  rapidTransactionDetection: false,
};

let settings = JSON.parse(localStorage.getItem("astr_settings") || "null") || defaultSettings;

export async function getReports(filters = {}) {
  await wait();
  let filtered = [...reports];
  if (filters.userId) {
    filtered = filtered.filter((r) => r.user_id.toLowerCase().includes(filters.userId.toLowerCase()));
  }
  if (filters.minRisk) {
    filtered = filtered.filter((r) => r.risk_score >= Number(filters.minRisk));
  }
  if (filters.fromDate) {
    filtered = filtered.filter((r) => r.date >= filters.fromDate);
  }
  if (filters.toDate) {
    filtered = filtered.filter((r) => r.date <= filters.toDate);
  }
  return filtered;
}

export async function generateStrReport(transactionId) {
  await wait(700);
  reports = reports.map((report) =>
    report.transaction_id === transactionId ? { ...report, status: "Submitted" } : report
  );
  return { ok: true, message: `STR report generated for ${transactionId}` };
}

export async function downloadReportPdf(transactionId) {
  await wait(500);
  const content = `Simulated PDF report for ${transactionId}\nGenerated at: ${new Date().toISOString()}`;
  const blob = new Blob([content], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${transactionId}-report.pdf`;
  link.click();
  URL.revokeObjectURL(url);
  return { ok: true };
}

export async function getTransactions() {
  await wait();
  const newTxn = {
    txn_id: `LIVE-${10000 + Math.floor(Math.random() * 90000)}`,
    user_id: `USR-${100 + Math.floor(Math.random() * 50)}`,
    amount: Math.round((Math.random() * 9000 + 50) * 100) / 100,
    location: locations[Math.floor(Math.random() * locations.length)],
    timestamp: new Date().toISOString(),
    risk_score: Math.floor(Math.random() * 100),
  };
  transactions = [newTxn, ...transactions].slice(0, 60);
  return transactions;
}

export async function getAnalytics() {
  await wait();
  const totalTransactions = transactions.length;
  const highRiskCount = transactions.filter((t) => t.risk_score > 80).length;
  const suspiciousPercent = totalTransactions ? Math.round((highRiskCount / totalTransactions) * 100) : 0;
  const riskDistribution = [
    { name: "Low", value: transactions.filter((t) => t.risk_score < 40).length },
    { name: "Medium", value: transactions.filter((t) => t.risk_score >= 40 && t.risk_score <= 80).length },
    { name: "High", value: highRiskCount },
  ];
  return {
    totalTransactions,
    suspiciousPercent,
    highRiskCount,
    trend: analyticsTrend,
    riskDistribution,
  };
}

export async function getAlerts() {
  await wait();
  if (Math.random() > 0.6) {
    alerts = [
      {
        alert_id: `ALT-${1000 + Math.floor(Math.random() * 9000)}`,
        transaction_id: `LIVE-${10000 + Math.floor(Math.random() * 90000)}`,
        severity: severityOptions[Math.floor(Math.random() * severityOptions.length)],
        status: "Active",
        timestamp: new Date().toISOString(),
      },
      ...alerts,
    ].slice(0, 25);
  }
  return alerts;
}

export async function resolveAlert(alertId) {
  await wait();
  alerts = alerts.map((a) => (a.alert_id === alertId ? { ...a, status: "Resolved" } : a));
  return { ok: true };
}

export async function escalateAlert(alertId) {
  await wait();
  alerts = alerts.map((a) =>
    a.alert_id === alertId ? { ...a, severity: "CRITICAL", status: "Active" } : a
  );
  return { ok: true };
}

export async function getSettings() {
  await wait(300);
  return settings;
}

export async function saveSettings(nextSettings) {
  await wait(600);
  if (nextSettings.riskThreshold < 0 || nextSettings.riskThreshold > 100) {
    throw new Error("Risk threshold must be between 0 and 100.");
  }
  settings = { ...nextSettings };
  localStorage.setItem("astr_settings", JSON.stringify(settings));
  return { ok: true, settings };
}
