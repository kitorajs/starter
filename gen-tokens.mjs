// Writes the design tokens every Kitora class reads (src/tokens.css) from one brand colour, a radius and a density.
// The stylesheet starts with `@import "tailwindcss"`, so src/styles.css imports it in that line's place. Change the
// brand here and restart `pnpm dev`; the whole app follows, light and dark.
import { writeFileSync } from "node:fs"
import { brandFrom, buildTheme, toTailwindV4 } from "@kitora/theme/core"

const brand = brandFrom("#4f46e5")
if (!brand) throw new Error("gen-tokens: the brand colour does not parse")
writeFileSync(new URL("./src/tokens.css", import.meta.url), toTailwindV4(buildTheme({ brand })))
