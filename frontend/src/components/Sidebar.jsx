import { html } from "htm/react";
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

const menuItems = [
  { to: "/reports", label: "Reports" },
  { to: "/transactions", label: "Transactions" },
  { to: "/analytics", label: "Refined Analytics" },
  { to: "/alerts", label: "Alert Status" },
  { to: "/settings", label: "Settings" },
];

export default function Sidebar() {
  const location = useLocation();
  useEffect(() => {
    console.log("[ASTR] Sidebar location:", location.pathname);
  }, [location.pathname]);

  return html`
    <aside className="fixed left-0 top-0 z-50 h-screen w-64 overflow-y-auto bg-white p-4 shadow-sm">
      <h1 className="mb-4 text-4xl font-extrabold text-blue-900">ASTR</h1>
      <nav className="space-y-2">
        ${menuItems.map((item) => {
          const active = location.pathname === item.to;
          return html`
            <${Link}
              key=${item.to}
              to=${item.to}
              onClick=${() => console.log("[ASTR] Navigate ->", item.to)}
              className=${`block rounded-lg px-4 py-2 text-lg ${
                active ? "bg-blue-100 text-blue-900" : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              ${item.label}
            <//>
          `;
        })}
      </nav>
    </aside>
  `;
}

