import { createRoot, hydrateRoot } from "react-dom/client";
import { lazy } from "react";
import { BrowserRouter } from "react-router-dom";
import App from "./App.tsx";
import "./index.css";
import "./components/docs/docs.css";

const DocsLayout = lazy(() => import("./components/docs/DocsLayout"));
const root = document.getElementById("root")!;
const app = (
  <BrowserRouter basename={import.meta.env.BASE_URL} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <App Docs={DocsLayout} />
  </BrowserRouter>
);

if (root.dataset.route === (location.pathname.replace(/\/$/, "") || "/")) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
