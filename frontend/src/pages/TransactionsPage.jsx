import React, { useEffect, useMemo, useState } from "react";
import { html } from "htm/react";
import Card from "../components/Card.js";
import DataTable from "../components/DataTable.js";
import LoadingState from "../components/LoadingState.js";
import { getTransactions } from "../services/api.js";

export default function TransactionsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [minRisk, setMinRisk] = useState("");

  const load = async () => {
    const result = await getTransactions();
    setRows(result);
    setLoading(false);
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, []);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      const keyword = `${r.txn_id} ${r.user_id} ${r.location}`.toLowerCase();
      const searchMatch = !search || keyword.includes(search.toLowerCase());
      const riskMatch = !minRisk || r.risk_score >= Number(minRisk);
      return searchMatch && riskMatch;
    });
  }, [rows, search, minRisk]);

  const columns = [
    { key: "txn_id", title: "Txn ID" },
    { key: "user_id", title: "User ID" },
    { key: "amount", title: "Amount", render: (row) => `$${row.amount.toFixed(2)}` },
    { key: "location", title: "Location" },
    { key: "timestamp", title: "Timestamp", render: (row) => new Date(row.timestamp).toLocaleString() },
    { key: "risk_score", title: "Risk Score" },
  ];

  return html`
    <${Card} title="Transactions - Live Feed">
      <div className="mb-4 grid grid-cols-1 gap-2 md:grid-cols-3">
        <input
          className="rounded border p-2"
          value=${search}
          onChange=${(e) => setSearch(e.target.value)}
          placeholder="Search by txn/user/location"
        />
        <input
          className="rounded border p-2"
          type="number"
          value=${minRisk}
          onChange=${(e) => setMinRisk(e.target.value)}
          placeholder="Min risk score"
        />
        <p className="rounded bg-blue-50 p-2 text-sm text-blue-700">Auto-refresh enabled every 5 seconds</p>
      </div>
      ${loading ? html`<${LoadingState} text="Loading live transactions..." />` : null}
      ${!loading
        ? html`<${DataTable}
            columns=${columns}
            rows=${filtered}
            rowClassName=${(row) => (row.risk_score > 80 ? "bg-rose-50" : "")}
          />`
        : null}
    <//>
  `;
}
