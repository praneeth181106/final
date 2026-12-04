import { html } from "htm/react";

export default function ErrorState({ text = "Something went wrong." }) {
  return html`<p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">${text}</p>`;
}
