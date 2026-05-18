import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import App from "./App.tsx";
import appStore from "./services/store.ts";
import "./index.css";
import "./tailwind.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Provider store={appStore.store}>
      <App />
    </Provider>
  </React.StrictMode>,
);
