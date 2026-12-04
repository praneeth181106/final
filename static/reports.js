const els = {
  userId: document.getElementById("userId"),
  minRisk: document.getElementById("minRisk"),
  fromDate: document.getElementById("fromDate"),
  toDate: document.getElementById("toDate"),
  applyBtn: document.getElementById("applyBtn"),
  resetBtn: document.getElementById("resetBtn"),
  rows: document.getElementById("reportRows"),
  toast: document.getElementById("toast"),
};

function badgeStatus(status) {
  const key = String(status || "Pending").toLowerCase();
  return `<span class="badge ${key}">${status}</span>`;
}

function showToast(msg, ok = true) {
  els.toast.innerHTML = msg
    ? `<div class="toast ${ok ? "ok" : "err"}">${msg}</div>`
    : "";
}

async function fetchReports() {
  showToast("", true);
  const params = new URLSearchParams();
  if (els.userId.value.trim()) params.set("user_id", els.userId.value.trim());
  if (els.minRisk.value) params.set("min_risk", els.minRisk.value);
  if (els.fromDate.value) params.set("from", els.fromDate.value);
  if (els.toDate.value) params.set("to", els.toDate.value);

  const res = await fetch(`/api/reports?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to load reports");
  const data = await res.json();
  return data.reports || [];
}

function render(rows) {
  els.rows.innerHTML = "";
  rows.forEach((r) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${r.transaction_id}</td>
      <td>${r.user_id}</td>
      <td>$${Number(r.amount).toFixed(2)}</td>
      <td>${r.risk_score}</td>
      <td>${badgeStatus(r.status)}</td>
      <td>${r.date}</td>
      <td>
        <button class="btn secondary" data-action="generate" data-id="${r.transaction_id}">Generate STR</button>
        <button class="btn primary" data-action="download" data-id="${r.transaction_id}">Download</button>
      </td>
    `;
    els.rows.appendChild(tr);
  });
}

async function load() {
  try {
    els.applyBtn.disabled = true;
    const rows = await fetchReports();
    render(rows);
  } catch (e) {
    showToast(e.message, false);
  } finally {
    els.applyBtn.disabled = false;
  }
}

els.applyBtn.addEventListener("click", load);
els.resetBtn.addEventListener("click", () => {
  els.userId.value = "";
  els.minRisk.value = "";
  els.fromDate.value = "";
  els.toDate.value = "";
  load();
});

els.rows.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;
  try {
    if (action === "generate") {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transaction_id: id }),
      });
      if (!res.ok) throw new Error("Failed to generate STR report");
      showToast(`STR report generated for ${id}`, true);
      await load();
    } else if (action === "download") {
      window.open(`/api/reports/${encodeURIComponent(id)}/download`, "_blank");
    }
  } catch (err) {
    showToast(err.message, false);
  }
});

load();

