import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { themeInitScript } from "@kitora/theme/dom"
import { defineConfig, type Plugin } from "vite"
import { THEME_OPTIONS } from "./src/theme-options"

/** Puts the theme kit's pre-paint script at the top of <head>: the stored mode and design language before the first paint. */
const themeInit = (): Plugin => ({
  name: "kitora-theme-init",
  transformIndexHtml: () => [{ tag: "script", children: themeInitScript(THEME_OPTIONS), injectTo: "head-prepend" }],
})

export default defineConfig({ plugins: [themeInit(), react(), tailwindcss()] })
