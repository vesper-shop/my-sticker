import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/plus-jakarta-sans";
import "./styles/tokens.css";
import "./styles/site.css";
import App from "./App";
import { syncLocaleMetadata } from "./lib/i18n";

const root = document.getElementById("root");
if (!root) throw new Error("Missing application root");

syncLocaleMetadata();
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
