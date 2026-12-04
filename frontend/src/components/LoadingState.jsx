import { html } from "htm/react";

export default function LoadingState({ text = "Loading..." }) {
  return html`<p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">${text}</p>`;
}
