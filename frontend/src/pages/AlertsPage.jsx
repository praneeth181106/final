import React, { useEffect, useMemo, useState } from "react";
import { html } from "htm/react";
import Badge from "../components/Badge.js";
import Button from "../components/Button.js";
import Card from "../components/Card.js";
import DataTable from "../components/DataTable.js";
import ErrorState from "../components/ErrorState.js";
import LoadingState from "../components/LoadingState.js";
import { escalateAlert, getAlerts, resolveAlert } from "../services/api.js";

function severityTone(severity) {
  const key = String(severity || "").toLowerCase();
  if (key === "critical") return "critical";
  if (key === "high") return "high";
  if (key === "medium") return "medium";
  return "low";
}

export default function AlertsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = async () => {
    try {
      setError("");
      const data = await getAlerts();
      setRows(data);
    } catch (err) {
      setError(err.message || "Failed to load alerts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, []);

  const activeCount = useMemo(() => rows.filter((a) => a.status === "Active").length, [rows]);

  const columns = [
    { key: "alert_id", title: "Alert ID" },
    { key: "transaction_id", title: "Transaction ID" },
    {
      key: "severity",
      title: "Severity",
      render: (row) => html`<${Badge} label=${row.severity} tone=${severityTone(row.severity)} />`,
    },
    {
      key: "status",
      title: "Status",
      render: (row) => html`<${Badge} label=${row.status} tone=${row.status.toLowerCase()} />`,
    },
    { key: "timestamp", title: "Timestamp", render: (row) => new Date(row.timestamp).toLocaleString() },
    {
      key: "actions",
      title: "Actions",
      render: (row) => html`
        <div className="flex gap-2">
          <${Button}
            variant="success"
            disabled=${row.status === "Resolved"}
            onClick=${async () => {
              await resolveAlert(row.alert_id);
              setMessage(`Resolved ${row.alert_id}`);
              await load();
            }}
          >
            Mark Resolved
          <//>
          <${Button}
            variant="danger"
            onClick=${async () => {
              await escalateAlert(row.alert_id);
              setMessage(`Escalated ${row.alert_id} to CRITICAL`);
              await load();
            }}
          >
            Escalate
          <//>
        </div>
      `,
    },
  ];

  return html`
    <${Card} title="Alert Status">
      <p className="mb-3 rounded bg-blue-50 p-2 text-sm text-blue-700">
        Polling every 5 seconds. Active alerts: <b>${activeCount}</b>
      </p>
      ${message
        ? html`<p className="mb-3 rounded bg-emerald-50 p-2 text-sm text-emerald-700">${message}</p>`
        : null}
      ${loading ? html`<${LoadingState} text="Loading alerts..." />` : null}
      ${error ? html`<${ErrorState} text=${error} />` : null}
      ${!loading && !error ? html`<${DataTable} columns=${columns} rows=${rows} />` : null}
    <//>
  `;
}

