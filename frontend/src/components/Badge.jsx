import { html } from "htm/react";

const styleMap = {
  pending: "bg-amber-100 text-amber-700",
  submitted: "bg-blue-100 text-blue-700",
  reviewed: "bg-emerald-100 text-emerald-700",
  low: "bg-emerald-100 text-emerald-700",
  medium: "bg-yellow-100 text-yellow-700",
  high: "bg-red-100 text-red-700",
  critical: "bg-rose-200 text-rose-800",
  active: "bg-orange-100 text-orange-700",
  resolved: "bg-emerald-100 text-emerald-700",
};

export default function Badge({ label, tone = "pending" }) {
  const klass =
    styleMap[String(tone || "").toLowerCase()] || styleMap.pending;
  return html`
    <span className=${`inline-block rounded-full px-2 py-1 text-xs font-semibold uppercase ${klass}`}>
      ${label}
    </span>
  `;
}
