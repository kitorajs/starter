# Kitora starter

A small, real app to start from: Vite, React, Tailwind v4 and TypeScript with the [Kitora](https://kitorajs.github.io) components, installed straight from GitHub. Clone it, run two commands, and replace the team-members screen with your own.

![The team members screen: a data grid of four members with role badges, a role filter and an Invite member button](docs/screenshots/1-members.png)

> **Pre-release.** Kitora is not on npm yet. Its packages install from [kitorajs/packages](https://github.com/kitorajs/packages), one tagged *snapshot* at a time (`snap-<date>-<source commit>`); this starter pins one. APIs can still change between snapshots.

## The screen, step by step

**1. The members.** A `DataGrid` from `@kitora/datagrid`, with `Badge` and `Button` from `@kitora/ui`. The brand colour comes from `@kitora/theme` (see `gen-tokens.mjs`).

**2. Filter by role.** A `Select` from `@kitora/ui`.

![The role filter open with All roles, Admin, Editor and Viewer](docs/screenshots/2-filter-open.png)

**3. Invite a member.** A `FormDialog` from `@kitora/form` with required fields and an email rule; errors show when you leave a field.

![The invite dialog showing "Enter a valid email" under an incomplete address](docs/screenshots/3-invite-validation.png)

**4. The new member in the grid** once the invite is sent.

![The grid with a fifth member, Erin Walsh](docs/screenshots/4-member-added.png)

**5. Reset the demo data.** A confirmation `Dialog` from `@kitora/ui`.

![The Reset demo data confirmation dialog with Cancel and Reset](docs/screenshots/5-reset-confirm.png)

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
| `src/app.tsx` | The screen: grid, filter, invite form, reset dialog. |
| `src/styles.css` | The tokens, Kitora's behaviour stylesheet, then one `tailwind.css` line per Kitora package or `@kitora/ui` module you use. |
| `gen-tokens.mjs` | Builds the light and dark tokens from one brand colour with `@kitora/theme`. Change `#4f46e5` and restart `pnpm dev`. |
| `package.json` | Every `@kitora/*` package at the same snapshot tag. |
| `pnpm-workspace.yaml`, `.npmrc` | The pnpm settings below. |
| `scripts/kitora-update.mjs` | `pnpm kitora:update`, below. |

## Add another package

Add it at the same tag as the others (copy the tag from `package.json`), then import its CSS. For example the charts:

```bash
pnpm add "github:kitorajs/packages#snap-20261127-29ac36d-7&path:/charts"
```

```css
/* src/styles.css */
@import "@kitora/charts/tailwind.css";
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

MIT, see [LICENSE](LICENSE).
