import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { ThemeProvider } from "@kitora/theme/react"
import { App } from "./app"
import { THEME_OPTIONS } from "./theme-options"
import "./styles.css"

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    {/* light, dark or the system's choice, and the design language; both are remembered in this browser, and
        vite.config.ts puts them on <html> before the first paint with the same options */}
    <ThemeProvider {...THEME_OPTIONS}>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
