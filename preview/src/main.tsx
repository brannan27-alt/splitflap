import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "../../registry/split-flap/split-flap.css";
import "./style.css";

const root = ReactDOM.createRoot(document.getElementById("root")!);

function renderApp() {
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}

void Promise.all([
  document.fonts.load('400 16px "Anton"'),
  document.fonts.load('400 16px "Open Sans"'),
]).then(
  renderApp,
  (error: unknown) => {
    console.error("Unable to load the portfolio fonts before animation.", error);
    renderApp();
  },
);
