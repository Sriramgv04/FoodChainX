import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { NotificationProvider } from "./context/NotificationContext";
import ToastStack from "./components/common/toast/ToastStack";

// Core UI Framework
import "bootstrap/dist/css/bootstrap.min.css";
import './assets/styles/variables.css';

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element not found");
}

createRoot(rootElement).render(
  <StrictMode>
    <NotificationProvider>
      <App />
      <ToastStack />
    </NotificationProvider>
  </StrictMode>,
);
