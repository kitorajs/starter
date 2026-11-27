import { useMemo, useState } from "react"
import { Badge } from "@kitora/ui/badge"
import { Button } from "@kitora/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@kitora/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@kitora/ui/select"
import { kit } from "@kitora/form/core"
import { FormDialog, SelectField, TextField } from "@kitora/form/fields"
import { DataGrid, DataGridProvider, DataGridUIProvider, createInMemoryAdapter, defineColumns } from "@kitora/datagrid"

type Role = "admin" | "editor" | "viewer"

interface Member {
  id: string
  name: string
  email: string
  role: Role
}

type Invite = Omit<Member, "id">

const ROLES: { value: Role; label: string }[] = [
  { value: "admin", label: "Admin" },
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" },
]
const ROLE_FILTER = [{ value: "all", label: "All roles" }, ...ROLES]
const roleLabel = (role: Role) => ROLES.find((r) => r.value === role)?.label ?? role

const SEED: Member[] = [
  { id: "1", name: "Alice Moreau", email: "alice@example.com", role: "admin" },
  { id: "2", name: "Bob Tanaka", email: "bob@example.com", role: "editor" },
  { id: "3", name: "Carol Nguyen", email: "carol@example.com", role: "editor" },
  { id: "4", name: "Dan Okafor", email: "dan@example.com", role: "viewer" },
]

const columns = defineColumns<Member>()([
  { id: "name", header: "Name", cell: (m) => m.name },
  { id: "email", header: "Email", cell: (m) => m.email },
  { id: "role", header: "Role", cell: (m) => <Badge variant={m.role === "admin" ? "default" : "secondary"}>{roleLabel(m.role)}</Badge> },
])

const { v } = kit<Invite>()
const inviteDefaults: Invite = { name: "", email: "", role: "viewer" }

// stub: replace with your API (POST /members); the wait shows the submit button's pending state
async function inviteMember(values: Invite): Promise<Member> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  return { ...values, id: crypto.randomUUID() }
}

export function App() {
  const [members, setMembers] = useState<Member[]>(SEED)
  const [role, setRole] = useState<string>("all")
  const visible = useMemo(() => (role === "all" ? members : members.filter((m) => m.role === role)), [members, role])
  // the in-memory adapter holds a copy of its rows: a new one per change keeps the grid in step with the state
  const adapter = useMemo(() => createInMemoryAdapter({ initial: visible }), [visible])

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <span aria-hidden className="size-7 rounded-md bg-primary" />
            <span className="font-semibold">Acme workspace</span>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                Reset demo data
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Reset demo data?</DialogTitle>
                <DialogDescription>The member list goes back to the four people it started with.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      setMembers(SEED)
                      setRole("all")
                    }}
                  >
                    Reset
                  </Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold tracking-tight">Team members</h1>
            <p className="text-sm text-muted-foreground">
              {members.length} people in this workspace. Built with Kitora: the button, dialogs, select, form and grid below come from <code>@kitora/*</code>, the colours from <code>@kitora/theme</code>.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Select items={ROLE_FILTER} value={role} onValueChange={(value) => setRole(String(value ?? "all"))}>
              <SelectTrigger className="w-40" aria-label="Filter by role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLE_FILTER.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {/* a fresh form each time it opens; it closes itself after a successful submit */}
            <FormDialog<Invite, Member>
              title="Invite a member"
              description="They get access as soon as you send the invite."
              trigger={<Button>Invite member</Button>}
              form={{ defaultValues: inviteDefaults, validateOn: "blur", revalidateOn: "change" }}
              submitLabel="Send invite"
              onSubmit={inviteMember}
              onSuccess={(member) => setMembers((list) => [...list, member])}
            >
              <TextField name="name" label="Name" placeholder="Erin Walsh" required />
              <TextField name="email" label="Email" type="email" placeholder="erin@example.com" required rules={[v.email("Enter a valid email")]} />
              <SelectField name="role" label="Role" options={ROLES} />
            </FormDialog>
          </div>
        </div>

        <DataGridUIProvider>
          <DataGridProvider adapter={adapter}>
            {/* the rows live in React state here, so the grid's own row editing (reorder, delete, duplicate) is off */}
            <DataGrid columns={columns} selectable={false} enableRowReorder={false} useAdapterDefaults={false} hideCopyHelpers />
          </DataGridProvider>
        </DataGridUIProvider>
      </main>
    </div>
  )
}
