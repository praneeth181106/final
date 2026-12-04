const els = {
  q: document.getElementById("q"),
  minRisk: document.getElementById("minRisk"),
  tier: document.getElementById("tier"),
  refreshBtn: document.getElementById("refreshBtn"),
  rows: document.getElementById("txRows"),
};

async function fetchTx() {
  const params = new URLSearchParams();
  if (els.q.value.trim()) params.set("q", els.q.value.trim());
  if (els.minRisk.value) params.set("min_risk", els.minRisk.value);
  if (els.tier.value) params.set("tier", els.tier.value);
  const res = await fetch(`/api/transactions?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to load transactions");
  const data = await res.json();
  return data.transactions || [];
}

function render(rows) {
  els.rows.innerHTML = "";
  rows.forEach((r) => {
    const tr = document.createElement("tr");
    if (Number(r.risk_score) > 80) tr.classList.add("highlight");
    tr.innerHTML = `
      <td>${r.txn_id}</td>
      <td>${r.user_id}</td>
      <td>$${Number(r.amount).toFixed(2)}</td>
      <td>${r.location}</td>
      <td>${r.timestamp || ""}</td>
      <td>${r.risk_score}</td>
    `;
    els.rows.appendChild(tr);
  });
}

async function load() {
  const rows = await fetchTx();
  render(rows);
}

els.refreshBtn.addEventListener("click", load);
els.q.addEventListener("input", () => setTimeout(load, 150));
els.minRisk.addEventListener("input", () => setTimeout(load, 150));
els.tier.addEventListener("change", load);

load();
setInterval(load, 5000);

