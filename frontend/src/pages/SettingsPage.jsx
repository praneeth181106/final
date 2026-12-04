import React, { useEffect, useState } from "react";
import { html } from "htm/react";
import Button from "../components/Button.js";
import Card from "../components/Card.js";
import ErrorState from "../components/ErrorState.js";
import LoadingState from "../components/LoadingState.js";
import { getSettings, saveSettings } from "../services/api.js";

function Toggle({ label, checked, onChange }) {
  return html`
    <label className="flex cursor-pointer items-center justify-between rounded-lg border p-3">
      <span className="text-sm font-medium">${label}</span>
      <input type="checkbox" checked=${checked} onChange=${(e) => onChange(e.target.checked)} />
    </label>
  `;
}

export default function SettingsPage() {
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    getSettings()
      .then((data) => setForm(data))
      .catch((err) => setError(err.message || "Failed to load settings."))
      .finally(() => setLoading(false));
  }, []);

  const onSave = async () => {
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await saveSettings(form);
      setSuccess("Settings saved successfully.");
    } catch (err) {
      setError(err.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return html`<${LoadingState} text="Loading settings..." />`;
  if (error && !form) return html`<${ErrorState} text=${error} />`;

  return html`
    <${Card} title="Settings - Detection Rules">
      ${error ? html`<${ErrorState} text=${error} />` : null}
      ${success
        ? html`<p className="mb-3 rounded bg-emerald-50 p-2 text-sm text-emerald-700">${success}</p>`
        : null}

      <div className="mb-4 rounded-lg border p-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">Risk Threshold</p>
          <p className="text-sm font-semibold">${form.riskThreshold}</p>
        </div>
        <input
          className="mt-2 w-full"
          type="range"
          min="0"
          max="100"
          value=${form.riskThreshold}
          onChange=${(e) => setForm((prev) => ({ ...prev, riskThreshold: Number(e.target.value) }))}
        />
        <p className="mt-2 text-xs text-slate-600">
          Transactions above this threshold can be considered high-risk in the UI (used by frontend mock APIs).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <${Toggle}
          label="Large transaction detection"
          checked=${form.largeTransactionDetection}
          onChange=${(value) => setForm((prev) => ({ ...prev, largeTransactionDetection: value }))}
        />
        <${Toggle}
          label="Location anomaly detection"
          checked=${form.locationAnomalyDetection}
          onChange=${(value) => setForm((prev) => ({ ...prev, locationAnomalyDetection: value }))}
        />
        <${Toggle}
          label="Rapid transaction detection"
          checked=${form.rapidTransactionDetection}
          onChange=${(value) => setForm((prev) => ({ ...prev, rapidTransactionDetection: value }))}
        />
      </div>

      <div className="mt-4 flex gap-2">
        <${Button} onClick=${onSave} disabled=${saving}>${saving ? "Saving..." : "Save Settings"}<//>
        <${Button}
          variant="secondary"
          onClick=${async () => {
            setLoading(true);
            const data = await getSettings();
            setForm(data);
            setLoading(false);
            setSuccess("");
            setError("");
          }}
        >
          Reload
        <//>
      </div>
    <//>
  `;
}

