import React from "react";
import { html } from "htm/react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Layout from "./components/Layout.js";
import ReportsPage from "./pages/ReportsPage.js";
import TransactionsPage from "./pages/TransactionsPage.js";
import AnalyticsPage from "./pages/AnalyticsPage.js";
import AlertsPage from "./pages/AlertsPage.js";
import SettingsPage from "./pages/SettingsPage.js";

function RouteLogger() {
  const location = useLocation();
  React.useEffect(() => {
    console.log("[ASTR] Route changed:", location.pathname);
  }, [location.pathname]);
  return null;
}

export default function App() {
  return html`
    <${BrowserRouter} basename="/module">
      <${RouteLogger} />
      <${Layout}>
        <${Routes}>
          <${Route} path="/" element=${html`<${Navigate} to="/reports" replace=${true} />`} />
          <${Route} path="/reports" element=${html`<${ReportsPage} />`} />
          <${Route} path="/transactions" element=${html`<${TransactionsPage} />`} />
          <${Route} path="/analytics" element=${html`<${AnalyticsPage} />`} />
          <${Route} path="/alerts" element=${html`<${AlertsPage} />`} />
          <${Route} path="/settings" element=${html`<${SettingsPage} />`} />
          <${Route} path="*" element=${html`<${Navigate} to="/reports" replace=${true} />`} />
        <//>
      <//>
    <//>
  `;
}

