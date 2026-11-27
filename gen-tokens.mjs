// Writes the design tokens every Kitora class reads (src/tokens.css) with @kitora/theme: Kitora's default theme, the
// one the Kitora site uses (colours for light and dark, radius, type, Geist font stacks, shadows, status colours and
// the base rules). The stylesheet starts with `@import "tailwindcss"`, so src/styles.css imports it in that line's
// place. For your own brand pass options, e.g. buildTheme({ brand: brandFrom("#0f766e") }), and restart `pnpm dev`.
import { writeFileSync } from "node:fs"
import { buildTheme, toTailwindV4 } from "@kitora/theme/core"

writeFileSync(new URL("./src/tokens.css", import.meta.url), toTailwindV4(buildTheme()))
