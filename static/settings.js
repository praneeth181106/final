const els = {
  risk: document.getElementById("riskThreshold"),
  riskValue: document.getElementById("riskValue"),
  largeTx: document.getElementById("largeTx"),
  locAnom: document.getElementById("locAnom"),
  rapidTx: document.getElementById("rapidTx"),
  save: document.getElementById("saveBtn"),
  reload: document.getElementById("reloadBtn"),
  toast: document.getElementById("toast"),
};

function showToast(msg, ok = true) {
  els.toast.innerHTML = msg ? `<div class="toast ${ok ? "ok" : "err"}">${msg}</div>` : "";
}

function setForm(s) {
  els.risk.value = s.risk_threshold;
  els.riskValue.textContent = s.risk_threshold;
  els.largeTx.checked = !!s.large_transaction_detection;
  els.locAnom.checked = !!s.location_anomaly_detection;
  els.rapidTx.checked = !!s.rapid_transaction_detection;
}

async function loadSettings() {
  const res = await fetch("/api/settings");
  if (!res.ok) throw new Error("Failed to load settings");
  const data = await res.json();
  setForm(data.settings);
}

async function saveSettings() {
  const payload = {
    risk_threshold: Number(els.risk.value),
    large_transaction_detection: els.largeTx.checked,
    location_anomaly_detection: els.locAnom.checked,
    rapid_transaction_detection: els.rapidTx.checked,
  };
  const res = await fetch("/api/settings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to save settings");
  const data = await res.json();
  setForm(data.settings);
}

els.risk.addEventListener("input", () => {
  els.riskValue.textContent = els.risk.value;
});

els.save.addEventListener("click", async () => {
  try {
    els.save.disabled = true;
    await saveSettings();
    showToast("Settings saved successfully.", true);
  } catch (e) {
    showToast(e.message, false);
  } finally {
    els.save.disabled = false;
  }
});

els.reload.addEventListener("click", async () => {
  try {
    await loadSettings();
    showToast("Settings reloaded.", true);
  } catch (e) {
    showToast(e.message, false);
  }
});

loadSettings().catch((e) => showToast(e.message, false));

