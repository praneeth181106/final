import { html } from "htm/react";
import Sidebar from "./Sidebar.js";

export default function Layout({ children }) {
  return html`
    <div className="min-h-screen bg-slate-100">
      <${Sidebar} />
      <main className="relative z-0 ml-64 p-4 md:p-6">${children}</main>
    </div>
  `;
}
