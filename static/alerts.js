const els = {
  refresh: document.getElementById("refreshBtn"),
  rows: document.getElementById("alertRows"),
  toast: document.getElementById("toast"),
};

function badgeSeverity(sev) {
  const key = String(sev || "LOW").toLowerCase();
  return `<span class="badge ${key}">${sev}</span>`;
}
function badgeStatus(st) {
  const key = String(st || "Active").toLowerCase();
  return `<span class="badge ${key}">${st}</span>`;
}
function showToast(msg, ok = true) {
  els.toast.innerHTML = msg ? `<div class="toast ${ok ? "ok" : "err"}">${msg}</div>` : "";
}

async function fetchAlerts() {
  const res = await fetch("/api/alerts");
  if (!res.ok) throw new Error("Failed to load alerts");
  const data = await res.json();
  return data.alerts || [];
}

function render(rows) {
  els.rows.innerHTML = "";
  rows.forEach((a) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${a.alert_id}</td>
      <td>${a.transaction_id}</td>
      <td>${badgeSeverity(a.severity)}</td>
      <td>${badgeStatus(a.status)}</td>
      <td>${a.timestamp}</td>
      <td>
        <button class="btn secondary" data-action="resolve" data-id="${a.alert_id}">Mark resolved</button>
        <button class="btn danger" data-action="escalate" data-id="${a.alert_id}">Escalate</button>
      </td>
    `;
    els.rows.appendChild(tr);
  });
}

async function load() {
  try {
    const rows = await fetchAlerts();
    render(rows);
  } catch (e) {
    showToast(e.message, false);
  }
}

els.refresh.addEventListener("click", load);
els.rows.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;
  const alertId = btn.dataset.id;
  try {
    const res = await fetch("/api/alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, alert_id: alertId }),
    });
    if (!res.ok) throw new Error("Action failed");
    showToast(`Updated ${alertId}`, true);
    await load();
  } catch (err) {
    showToast(err.message, false);
  }
});

load();
setInterval(load, 5000);

