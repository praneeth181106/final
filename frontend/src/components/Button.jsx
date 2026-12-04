import { html } from "htm/react";

export default function Button({
  children,
  onClick,
  variant = "primary",
  type = "button",
  className = "",
  disabled = false,
}) {
  const base = "rounded-lg px-3 py-2 text-sm font-semibold transition disabled:opacity-50";
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    secondary: "bg-slate-200 text-slate-800 hover:bg-slate-300",
    danger: "bg-red-600 text-white hover:bg-red-700",
    success: "bg-emerald-600 text-white hover:bg-emerald-700",
  };

  return html`
    <button
      type=${type}
      onClick=${onClick}
      disabled=${disabled}
      className=${`${base} ${variants[variant] || variants.primary} ${className}`}
    >
      ${children}
    </button>
  `;
}
