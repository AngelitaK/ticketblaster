import 'inter-ui/inter.css'

import * as React from "react";
import * as ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from '@opengovsg/design-system-react'
import { HelmetProvider } from "react-helmet-async";

import customTheme from "~shared/theme";

import App from "./App";

import { AuthProvider } from "~auth";

const helmetContext = {};

const rootElement = document.getElementById("root");
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <ThemeProvider theme={customTheme}>
          <BrowserRouter>
            <AuthProvider>
              <HelmetProvider context={helmetContext}>
                <App />
              </HelmetProvider>
            </AuthProvider>
          </BrowserRouter>
      </ThemeProvider>
    </React.StrictMode>,
  );
}
