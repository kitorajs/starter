import type { ThemeInitScriptOptions } from "@kitora/theme/dom"

// One set of theme options for the ThemeProvider (src/main.tsx) and the script vite.config.ts puts at the top of
// <head> (themeInitScript): the same storage key and default mode, so a stored dark choice paints dark on the first
// frame of a hard load, before React starts.
export const THEME_OPTIONS = { storageKey: "kitora-starter", defaultMode: "system" } as const satisfies ThemeInitScriptOptions
