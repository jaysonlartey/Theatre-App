import React from "react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import "@alisaitteke/seatmap-canvas/dist/esm/seatmap.canvas.css";
import { DarkModeProvider } from "@rbnd/react-dark-mode";
import Cookies from "js-cookie";

const savedTheme = Cookies.get("personalization_theme");
if (savedTheme === "dark") {
  document.documentElement.classList.add("dark-mode");
  document.documentElement.classList.remove("light-mode");
} else if (savedTheme === "light") {
  document.documentElement.classList.add("light-mode");
  document.documentElement.classList.remove("dark-mode");
} // Ensure the root element exists in the DOM
const rootElement = document.getElementById('root') as HTMLElement;

createRoot(rootElement).render(
  <StrictMode>
    <AuthProvider>
      <DarkModeProvider>
        <App />
      </DarkModeProvider>
    </AuthProvider>
  </StrictMode>
);
