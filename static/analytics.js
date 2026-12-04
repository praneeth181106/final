const els = {
  total: document.getElementById("kpiTotal"),
  suspPct: document.getElementById("kpiSuspPct"),
  high: document.getElementById("kpiHigh"),
  line: document.getElementById("lineChart"),
  pie: document.getElementById("pieChart"),
};

let lineChart = null;
let pieChart = null;

async function fetchAnalytics() {
  const res = await fetch("/api/analytics");
  if (!res.ok) throw new Error("Failed to load analytics");
  return await res.json();
}

function renderCharts(data) {
  els.total.textContent = data.total_transactions ?? 0;
  els.suspPct.textContent = `${data.suspicious_percent ?? 0}%`;
  els.high.textContent = data.high_risk_count ?? 0;

  const lineLabels = (data.trend || []).map((x) => x.period);
  const lineData = (data.trend || []).map((x) => x.transactions);
  const lineSusp = (data.trend || []).map((x) => x.suspicious);

  if (lineChart) lineChart.destroy();
  lineChart = new Chart(els.line, {
    type: "line",
    data: {
      labels: lineLabels,
      datasets: [
        { label: "Transactions", data: lineData, borderColor: "#2563eb", tension: 0.3 },
        { label: "Suspicious", data: lineSusp, borderColor: "#dc2626", tension: 0.3 },
      ],
    },
    options: { responsive: true, maintainAspectRatio: true },
  });

  const pieLabels = (data.risk_distribution || []).map((x) => x.name);
  const pieData = (data.risk_distribution || []).map((x) => x.value);
  if (pieChart) pieChart.destroy();
  pieChart = new Chart(els.pie, {
    type: "pie",
    data: {
      labels: pieLabels,
      datasets: [{ data: pieData, backgroundColor: ["#22c55e", "#f59e0b", "#ef4444"] }],
    },
    options: { responsive: true, maintainAspectRatio: true },
  });
}

async function load() {
  const data = await fetchAnalytics();
  renderCharts(data);
}

load();
setInterval(load, 8000);

