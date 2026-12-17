# Kitora starter

A real app to start from: Vite, React, Tailwind v4 and TypeScript with the [Kitora](https://kitorajs.github.io) components, installed straight from GitHub. An app shell with a sidebar, a workspace switcher, a header and three working pages, in Kitora's default theme (the one the Kitora site uses), with light and dark mode and a live design-language switch. Clone it, run two commands, and make the pages your own.

![The dashboard: the sidebar with the app's brand (the Kitora mark and "Acme Cloud") above the Acme workspace, stat cards with sparklines, a stacked area chart of visits and an activity feed](docs/screenshots/1-dashboard.png)

> **Pre-release.** Kitora is not on npm yet. Its packages install from [kitorajs/packages](https://github.com/kitorajs/packages), one tagged *snapshot* at a time (`snap-<date>-<source commit>`); this starter pins one. APIs can still change between snapshots.

## The app, page by page

**Dashboard.** Stat cards with sparklines and trends (`@kitora/display`), a stacked area chart (`@kitora/charts`) and an activity timeline, inside the shell (`@kitora/shell` and `@kitora/sidebar`). The header has the breadcrumbs, the design-language menu, the light and dark switch and the account menu.

**Members.** A data grid (`@kitora/datagrid`) with avatars and role badges, a role filter (`Select` from `@kitora/ui`), and a reset confirmation (`Dialog`).

![The members page: four members in a grid with avatars, emails and role badges, a role filter, and the Reset demo data and Invite member buttons](docs/screenshots/2-members.png)

**Invite a member.** A `FormDialog` from `@kitora/form`: required fields and an email rule, errors shown when you leave a field, and a help button after the Role label that explains each role (`help` on the field); the new member appears in the grid.

![The invite dialog showing "Enter a valid email" under an incomplete address, and a help button after the Role label](docs/screenshots/3-invite.png)

**Settings.** A form engine form in carded sections: text fields, a textarea, a select and switches, saved with one button, and the email domain's checks as a `CheckList` from `@kitora/feedback` (passed, failed with a Check again button, not checked yet).

![The settings page: a Profile card with name, email and about you, an Email domain card with four check results, and a Preferences card with the time zone and two notification switches](docs/screenshots/4-settings.png)

**Brand and workspaces.** The sidebar's header shows the app's brand, `SidebarBrand` (`@kitora/sidebar`): the logo with a light and a dark image, the name, a link home; in the rail it is the logo alone, named by a tooltip. Under it sits the workspace switcher; its "Create workspace" opens the create-workspace dialog from `@kitora/auth`: the address is suggested from the name until you edit it, checked for availability as you type, and the new workspace opens when it is created. The account menu's "First-run page" shows what a signed-in user with no workspace sees.

![The workspace switcher open under the brand: Acme and Widgets Inc with initials tiles, and Create workspace](docs/screenshots/5-workspaces.png)

![The create-workspace dialog: the name Acme and the address acme, marked "This address is already in use"](docs/screenshots/6-create-workspace.png)

![The first-run page: a centred card, "Create your first workspace", with the name and address fields](docs/screenshots/7-first-run.png)

## Use this template

On GitHub, press **Use this template** to make your own repository from this one. Or from a terminal:

```bash
git clone --depth 1 https://github.com/kitorajs/starter.git my-app
cd my-app
rm -rf .git && git init
pnpm install
pnpm dev
```

`pnpm dev` writes the design tokens (`src/tokens.css`) and starts Vite; `pnpm build` type-checks and builds to `dist/`.

You need Node 20.19 or later and **pnpm**. npm, Yarn and Bun cannot install Kitora from GitHub: each package is a folder of the [kitorajs/packages](https://github.com/kitorajs/packages) repository, and only pnpm installs a folder of a git repository. Checked with pnpm 9.15, 10.33, 11.29 and 12.23.

## What is where

| File | What it does |
|---|---|
| `src/app.tsx` | The shell: sidebar (with the brand, the workspace switcher and the create-workspace dialog), header, the page list, the first-run page and the address-bar routing (`#/members`). Add a page to `PAGES` and `NAV`. |
| `src/pages/` | The three pages: `dashboard.tsx`, `members.tsx`, `settings.tsx`. |
| `src/main.tsx` | The theme kit's `ThemeProvider`: light, dark or the system's choice, and the design language, both remembered in the browser. |
| `src/theme-options.ts`, `vite.config.ts` | One set of theme options for the provider and for `themeInitScript`, which `vite.config.ts` puts at the top of `<head>`: a stored dark choice paints dark on the first frame, with no white flash. |
| `gen-tokens.mjs` | Writes Kitora's default theme with `@kitora/theme`: colours for light and dark, radius, type, the Geist font stacks, shadows and the base rules. Pass a brand colour there for your own. |
| `src/styles.css` | The tokens, the Geist fonts, Kitora's behaviour stylesheet, then one `tailwind.css` line per Kitora package the app uses. |
| `package.json` | Every `@kitora/*` package at the same snapshot tag. |
| `pnpm-workspace.yaml`, `.npmrc` | The pnpm settings below. |
| `scripts/kitora-update.mjs` | `pnpm kitora:update`, below. |

## Your own brand

The default theme is the Kitora site's. For your own, change one line in `gen-tokens.mjs` and restart `pnpm dev`; light and dark both follow, with contrast checked:

```js
import { brandFrom, buildTheme, toTailwindV4 } from "@kitora/theme/core"

writeFileSync(new URL("./src/tokens.css", import.meta.url), toTailwindV4(buildTheme({ brand: brandFrom("#0f766e") })))
```

## Add another package

Add it at the same tag as the others (copy the tag from `package.json`), then import its CSS. For example the toasts and alerts:

```bash
pnpm add "github:kitorajs/packages#snap-20261217-926018e&path:/feedback"
```

```css
/* src/styles.css */
@import "@kitora/feedback/tailwind.css";
```

The package list, with a docs link for each, is in the [kitorajs/packages README](https://github.com/kitorajs/packages#packages); each package's own README there has its install line and CSS imports.

## Update to a newer snapshot

```bash
pnpm kitora:update
```

It moves every `@kitora/*` dependency to the newest snapshot together (the tag on the head of kitorajs/packages) and runs `pnpm install`. `pnpm kitora:update snap-YYYYMMDD-abc1234` picks a given one. Never update one `@kitora/*` package on its own: every package of a snapshot depends on the others at that snapshot, and two snapshots in one app mean two copies of a package.

## pnpm settings

pnpm 11 and later refuse git dependencies inside git dependencies (Kitora's packages depend on each other through GitHub) unless the app allows them, which `pnpm-workspace.yaml` does:

```yaml
packages:
  - .
blockExoticSubdeps: false
```

The `packages` list is there for pnpm 9, which refuses the file without it; `.npmrc` sets `ignore-workspace-root-check=true` so pnpm 9 does not ask for `-w` on every `pnpm add`. pnpm 10 needs neither; pnpm 11 and later need only the last line.

## Licence

MIT, see [LICENSE](LICENSE). The Kitora mark in `src/assets/` (shown by the sidebar brand) is the Kitora project's logo; replace it with your own.
