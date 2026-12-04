import { html } from "htm/react";

export default function DataTable({ columns, rows, rowClassName }) {
  return html`
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="min-w-full bg-white">
        <thead className="bg-slate-100">
          <tr>
            ${columns.map(
              (col) => html`
                <th
                  key=${col.key}
                  className="px-3 py-2 text-left text-xs font-semibold uppercase text-slate-600"
                >
                  ${col.title}
                </th>
              `
            )}
          </tr>
        </thead>
        <tbody>
          ${rows.map((row, idx) => {
            const key = row.id || row.txn_id || idx;
            const klass = rowClassName ? rowClassName(row) : "";
            return html`
              <tr key=${key} className=${klass}>
                ${columns.map((col) => {
                  const cellKey = `${col.key}-${key}`;
                  const value = col.render ? col.render(row) : row[col.key];
                  return html`
                    <td key=${cellKey} className="border-t px-3 py-2 text-sm">
                      ${value}
                    </td>
                  `;
                })}
              </tr>
            `;
          })}
        </tbody>
      </table>
    </div>
  `;
}
