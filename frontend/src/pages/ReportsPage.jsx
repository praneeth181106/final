import React, { useEffect, useMemo, useState } from "react";
import { html } from "htm/react";
import Badge from "../components/Badge.js";
import Button from "../components/Button.js";
import Card from "../components/Card.js";
import DataTable from "../components/DataTable.js";
import ErrorState from "../components/ErrorState.js";
import LoadingState from "../components/LoadingState.js";
import { downloadReportPdf, generateStrReport, getReports } from "../services/api.js";

export default function ReportsPage() {
  const [rows, setRows] = useState([]);
  const [filters, setFilters] = useState({ userId: "", minRisk: "", fromDate: "", toDate: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const result = await getReports(filters);
      setRows(result);
    } catch (err) {
      setError(err.message || "Failed to load reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const columns = useMemo(
    () => [
      { key: "transaction_id", title: "Transaction ID" },
      { key: "user_id", title: "User ID" },
      { key: "amount", title: "Amount", render: (row) => `$${row.amount.toFixed(2)}` },
      { key: "risk_score", title: "Risk Score" },
      {
        key: "status",
        title: "Status",
        render: (row) => html`<${Badge} label=${row.status} tone=${row.status.toLowerCase()} />`,
      },
      { key: "date", title: "Date" },
      {
        key: "actions",
        title: "Actions",
        render: (row) => html`
          <div className="flex gap-2">
            <${Button}
              variant="secondary"
              onClick=${async () => {
                const res = await generateStrReport(row.transaction_id);
                setMessage(res.message);
                await load();
              }}
            >
              Generate STR
            <//>
            <${Button} variant="primary" onClick=${() => downloadReportPdf(row.transaction_id)}>
              Download PDF
            <//>
          </div>
        `,
      },
    ],
    [rows]
  );

  return html`
    <${Card} title="Reports - Suspicious Transactions">
      <div className="mb-4 grid grid-cols-1 gap-2 md:grid-cols-4">
        <input
          className="rounded border p-2"
          placeholder="User ID"
          value=${filters.userId}
          onChange=${(e) => setFilters((prev) => ({ ...prev, userId: e.target.value }))}
        />
        <input
          className="rounded border p-2"
          type="number"
          placeholder="Min Risk Score"
          value=${filters.minRisk}
          onChange=${(e) => setFilters((prev) => ({ ...prev, minRisk: e.target.value }))}
        />
        <input
          className="rounded border p-2"
          type="date"
          value=${filters.fromDate}
          onChange=${(e) => setFilters((prev) => ({ ...prev, fromDate: e.target.value }))}
        />
        <input
          className="rounded border p-2"
          type="date"
          value=${filters.toDate}
          onChange=${(e) => setFilters((prev) => ({ ...prev, toDate: e.target.value }))}
        />
      </div>
      <div className="mb-4 flex gap-2">
        <${Button} onClick=${load}>Apply Filters<//>
        <${Button}
          variant="secondary"
          onClick=${() => {
            setFilters({ userId: "", minRisk: "", fromDate: "", toDate: "" });
            setTimeout(load, 0);
          }}
        >
          Reset
        <//>
      </div>
      ${message
        ? html`<p className="mb-3 rounded bg-emerald-50 p-2 text-sm text-emerald-700">${message}</p>`
        : null}
      ${loading ? html`<${LoadingState} text="Loading reports..." />` : null}
      ${error ? html`<${ErrorState} text=${error} />` : null}
      ${!loading && !error ? html`<${DataTable} columns=${columns} rows=${rows} />` : null}
    <//>
  `;
}
