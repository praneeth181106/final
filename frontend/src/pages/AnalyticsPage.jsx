import React, { useEffect, useRef, useState } from "react";
import { html } from "htm/react";
import Chart from "chart.js/auto";
import Card from "../components/Card.js";
import LoadingState from "../components/LoadingState.js";
import { getAnalytics } from "../services/api.js";

function ChartCanvas({ config }) {
  const ref = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    if (chartRef.current) chartRef.current.destroy();
    chartRef.current = new Chart(ref.current, config);
    return () => {
      if (chartRef.current) chartRef.current.destroy();
    };
  }, [config]);

  return html`<canvas ref=${ref}></canvas>`;
}

export default function AnalyticsPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    getAnalytics().then(setData);
  }, []);

  if (!data) return html`<${LoadingState} text="Loading analytics..." />`;

  const lineConfig = {
    type: "line",
    data: {
      labels: data.trend.map((d) => d.period),
      datasets: [
        { label: "Transactions", data: data.trend.map((d) => d.transactions), borderColor: "#2563eb", tension: 0.3 },
        { label: "Suspicious", data: data.trend.map((d) => d.suspicious), borderColor: "#dc2626", tension: 0.3 },
      ],
    },
    options: { responsive: true, maintainAspectRatio: false },
  };

  const pieConfig = {
    type: "pie",
    data: {
      labels: data.riskDistribution.map((d) => d.name),
      datasets: [
        {
          data: data.riskDistribution.map((d) => d.value),
          backgroundColor: ["#22c55e", "#f59e0b", "#ef4444"],
        },
      ],
    },
    options: { responsive: true, maintainAspectRatio: false },
  };

  return html`
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <${Card} title="Total Transactions"><p className="text-3xl font-bold">${data.totalTransactions}</p><//>
        <${Card} title="Suspicious Transactions %"><p className="text-3xl font-bold">${data.suspiciousPercent}%</p><//>
        <${Card} title="High-Risk Count"><p className="text-3xl font-bold">${data.highRiskCount}</p><//>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <${Card} title="Transactions Over Time">
          <div className="h-72"><${ChartCanvas} config=${lineConfig} /><//>
        <//>
        <${Card} title="Risk Distribution">
          <div className="h-72"><${ChartCanvas} config=${pieConfig} /><//>
        <//>
      </div>
    </div>
  `;
}

