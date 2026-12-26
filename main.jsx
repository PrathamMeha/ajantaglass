import React from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
import Public from "./Public";

createRoot(document.querySelector("#root")).render(
  <React.StrictMode>
    <Public />
  </React.StrictMode>,
);
