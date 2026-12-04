import { html } from "htm/react";

export default function Card({ title, children, className = "" }) {
  return html`
    <div className=${`rounded-xl bg-white p-4 shadow-sm ${className}`}>
      ${title ? html`<h3 className="mb-3 text-lg font-semibold">${title}</h3>` : null}
      ${children}
    </div>
  `;
}
