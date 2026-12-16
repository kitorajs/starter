import { useEffect, useMemo, useState, type ComponentType } from "react"
import { AppWindow, ChevronDown, DoorOpen, LayoutDashboard, LifeBuoy, Moon, Settings, Sun, Users } from "lucide-react"
import { CreateWorkspaceDialog, FirstWorkspacePage, type NewWorkspace } from "@kitora/auth/ui"
import { AppShell, breadcrumbsFor, ShellBreadcrumbs, ShellHeader, ShellUserMenu } from "@kitora/shell"
import { Sidebar, SidebarBrand, SidebarNav, WorkspaceSwitcher, type NavSection, type SidebarIconComponent, type WorkspaceOption } from "@kitora/sidebar"
import { useLanguage, useTheme } from "@kitora/theme/react"
import { Button } from "@kitora/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu"
import markUrl from "./assets/mark.svg"
import markDarkUrl from "./assets/mark-dark.svg"
import { DashboardPage } from "./pages/dashboard"
import { MembersPage } from "./pages/members"
import { SettingsPage } from "./pages/settings"

// The app's pages: one entry per page, its nav item and what it renders. Add a page here and it is in the sidebar,
// the breadcrumbs and the address bar (`#/<path>`).
const PAGES: Record<string, ComponentType> = { "/dashboard": DashboardPage, "/members": MembersPage, "/settings": SettingsPage }
const HOME = "/dashboard"
/** The first-run page (a full window, outside the shell): not in the nav, opened from the account menu. */
const WELCOME = "/welcome"

const ICONS: Readonly<Record<string, SidebarIconComponent>> = { dashboard: LayoutDashboard, users: Users, settings: Settings, help: LifeBuoy }
const NAV: readonly NavSection[] = [
  {
    id: "workspace",
    label: "Workspace",
    items: [
      { id: "dashboard", label: "Dashboard", href: "/dashboard", icon: { name: "dashboard" } },
      { id: "members", label: "Members", href: "/members", icon: { name: "users" }, badge: { count: 4 } },
      { id: "settings", label: "Settings", href: "/settings", icon: { name: "settings" } },
    ],
  },
]
const FOOTER_NAV: readonly NavSection[] = [{ id: "help", label: "", items: [{ id: "docs", label: "Kitora docs", href: "https://kitorajs.github.io/docs", icon: { name: "help" } }] }]

/** The page in the address bar's hash (`#/members`), so a reload or a shared link opens the same page. */
function usePath(): readonly [string, (path: string) => void] {
  const read = () => {
    const path = window.location.hash.replace(/^#/, "")
    return path in PAGES || path === WELCOME ? path : HOME
  }
  const [path, setPath] = useState(read)
  useEffect(() => {
    const onHash = () => setPath(read())
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [])
  return [path, (next: string) => (window.location.hash = next)] as const
}

/** A workspace of the demo: the switcher's entry and its address. */
interface Workspace {
  readonly id: string
  readonly name: string
  readonly slug: string
}
const WORKSPACES: readonly Workspace[] = [
  { id: "acme", name: "Acme", slug: "acme" },
  { id: "widgets", name: "Widgets Inc", slug: "widgets" },
]

/** Pretends to ask a server whether an address is free: the ones in use are taken. */
function availability(workspaces: readonly Workspace[]) {
  return (slug: string, signal: AbortSignal) =>
    new Promise<string | null>((resolve, reject) => {
      const timer = setTimeout(() => resolve(workspaces.some((w) => w.slug === slug) ? "This address is already in use" : null), 250)
      signal.addEventListener("abort", () => (clearTimeout(timer), reject(signal.reason)))
    })
}

/**
 * The sidebar's header (`@kitora/sidebar`): the product's brand (its mark, light and dark, and its name, a link home;
 * the mark alone in the rail) over the workspace switcher with an initials tile per workspace; "Create workspace"
 * opens `@kitora/auth`'s dialog (form, suggested address, availability check).
 */
function Workspaces({ workspaces, current, onSelect, onCreate }: { readonly workspaces: readonly Workspace[]; readonly current: string; readonly onSelect: (id: string) => void; readonly onCreate: (w: NewWorkspace) => void }) {
  const [creating, setCreating] = useState(false)
  const checkSlug = useMemo(() => availability(workspaces), [workspaces])
  const options: readonly WorkspaceOption[] = workspaces.map((w) => ({ id: w.id, name: w.name, detail: `acme.example.com/${w.slug}`, icon: { initials: w.name.slice(0, 2).toUpperCase() } }))
  return (
    <>
      <SidebarBrand name="Acme Cloud" logo={{ src: markUrl, srcDark: markDarkUrl }} href={`#${HOME}`} />
      <WorkspaceSwitcher workspaces={options} current={current} onSelect={onSelect} actions={[{ id: "create", label: "Create workspace", onSelect: () => setCreating(true) }]} />
      <CreateWorkspaceDialog open={creating} onOpenChange={setCreating} slugPrefix="acme.example.com/" checkSlug={checkSlug} onSubmit={onCreate} />
    </>
  )
}

/** Light and dark, from the theme kit's provider (src/main.tsx). */
function ModeButton() {
  const { scheme, setMode } = useTheme()
  const next = scheme === "dark" ? "light" : "dark"
  return (
    <Button variant="ghost" size="icon-sm" aria-label={`Switch to ${next} mode`} onClick={() => setMode(next)}>
      {scheme === "dark" ? <Sun /> : <Moon />}
    </Button>
  )
}

/** The design language (Kitora, macOS, Windows, Material, …): every component restyles live. */
function LanguageMenu() {
  const { language, choices, setLanguage } = useLanguage()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="sm" aria-label={`Design language: ${language.label}`} />}>
        <AppWindow />
        <span className="hidden sm:inline">{language.label}</span>
        <ChevronDown className="opacity-60" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Design language</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={language.id} onValueChange={(id: string) => setLanguage(id)}>
            {choices.map((l) => (
              <DropdownMenuRadioItem key={l.id} value={l.id} closeOnClick>
                {l.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function App() {
  const [path, go] = usePath()
  const [workspaces, setWorkspaces] = useState(WORKSPACES)
  const [current, setCurrent] = useState(WORKSPACES[0].id)
  const workspace = workspaces.find((w) => w.id === current) ?? workspaces[0]
  const crumbs = breadcrumbsFor(NAV, path, { root: { id: workspace.id, label: workspace.name, href: HOME } })
  const Page = PAGES[path] ?? DashboardPage
  // a real app creates it on its server; here it joins the list and opens
  const create = async (w: NewWorkspace) => {
    await new Promise((resolve) => setTimeout(resolve, 400))
    setWorkspaces((list) => [...list, { id: w.slug, name: w.name, slug: w.slug }])
    setCurrent(w.slug)
    go(HOME)
  }
  // The first-run page: what a signed-in user with no workspace sees (here from the account menu)
  if (path === WELCOME)
    return (
      <FirstWorkspacePage
        pageClassName="h-dvh"
        logo={
          <>
            <img src={markUrl} alt="" className="size-9 dark:hidden" />
            <img src={markDarkUrl} alt="" className="hidden size-9 dark:block" />
          </>
        }
        slugPrefix="acme.example.com/"
        checkSlug={availability(workspaces)}
        onSubmit={create}
        footer={
          <span>
            Signed in as alice@example.com ·{" "}
            <a href={`#${HOME}`} className="font-medium text-foreground underline-offset-4 hover:underline">
              Back to the app
            </a>
          </span>
        }
      />
    )
  const navigate = (href: string | undefined, event: { preventDefault(): void }) => {
    if (!href?.startsWith("/")) return // external links (the docs) open as links
    event.preventDefault()
    go(href)
  }
  return (
    <AppShell
      // the shell fills its container; here that is the whole window
      className="h-dvh"
      location={path}
      provider={{ icons: ICONS, label: "Acme" }}
      sidebar={
        <Sidebar header={<Workspaces workspaces={workspaces} current={workspace.id} onSelect={setCurrent} onCreate={create} />} footer={<SidebarNav nav={FOOTER_NAV} onNavigate={(item, e) => navigate(item.href, e)} />}>
          <SidebarNav nav={NAV} onNavigate={(item, e) => navigate(item.href, e)} />
        </Sidebar>
      }
      header={
        <ShellHeader
          start={<ShellBreadcrumbs items={crumbs} onNavigate={(c, e) => navigate(c.href, e)} />}
          end={
            <>
              <LanguageMenu />
              <ModeButton />
              <ShellUserMenu
                name="Alice Moreau"
                email="alice@example.com"
                actions={[
                  { id: "settings", label: "Settings", icon: <Settings />, onSelect: () => go("/settings") },
                  { id: "welcome", label: "First-run page", icon: <DoorOpen />, onSelect: () => go(WELCOME) },
                ]}
              />
            </>
          }
        />
      }
    >
      <Page />
    </AppShell>
  )
}
