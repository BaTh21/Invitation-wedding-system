
import React from "react";
import ReactDOM from "react-dom/client";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";

import App from "./App";

const theme = createTheme({
  palette: {
    primary: {
      main: "#8b5e3c",
    },
    secondary: {
      main: "#a67c45",
    },
    background: {
      default: "#f8f5f0",
    },
  },
  typography: {
    fontFamily: '"Inter", "Noto Sans Khmer", sans-serif',
  },
  shape: {
    borderRadius: 12,
  },
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
