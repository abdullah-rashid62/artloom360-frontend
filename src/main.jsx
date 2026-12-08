import React from "react";
import ReactDOM from "react-dom/client";
import { HeroUIProvider, ToastProvider } from "@heroui/react";
import App from "./App";
import "./styles/globals.css";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "./providers/theme-provider";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <HeroUIProvider>
        {/* <ToastProvider > */}
        <ToastProvider placement={"top-center"} toastOffset={60} />

        <div className="h-screen flex items-start justify-center dark text-foreground bg-background">
          <App />
        </div>

        {/* </ToastProvider> */}
      </HeroUIProvider>
    </BrowserRouter>
  </React.StrictMode>
);
