import { useMemo, useState } from "react"
import { UserPlus } from "lucide-react"
import { DataGrid, DataGridProvider, DataGridUIProvider, createInMemoryAdapter, defineColumns } from "@kitora/datagrid"
import { kit } from "@kitora/form/core"
import { FormDialog, SelectField, TextField } from "@kitora/form/fields"
import { ShellPage } from "@kitora/shell"
import { Avatar, AvatarFallback } from "@kitora/ui/avatar"
import { Badge } from "@kitora/ui/badge"
import { Button } from "@kitora/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@kitora/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@kitora/ui/select"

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
// The help beside the Role label: what each role may do, as data (a definition's field node takes the same shape).
const ROLE_HELP = {
  title: "Roles",
  body: "What the new member may do in this workspace. You can change it later.",
  sections: [
    { title: "Admin", body: "Everything, including members, billing and deleting the workspace." },
    { title: "Editor", body: "Create and change projects and their content." },
    { title: "Viewer", body: "Read everything, change nothing." },
  ],
}
const ROLE_FILTER = [{ value: "all", label: "All roles" }, ...ROLES]
const roleLabel = (role: Role) => ROLES.find((r) => r.value === role)?.label ?? role
const initials = (name: string) => name.split(" ").map((w) => w[0]).join("").slice(0, 2)

const SEED: Member[] = [
  { id: "1", name: "Alice Moreau", email: "alice@example.com", role: "admin" },
  { id: "2", name: "Bob Tanaka", email: "bob@example.com", role: "editor" },
  { id: "3", name: "Carol Nguyen", email: "carol@example.com", role: "editor" },
  { id: "4", name: "Dan Okafor", email: "dan@example.com", role: "viewer" },
]

const columns = defineColumns<Member>()([
  {
    id: "name",
    header: "Name",
    cell: (m) => (
      <span className="flex items-center gap-2.5">
        <Avatar size="sm">
          <AvatarFallback>{initials(m.name)}</AvatarFallback>
        </Avatar>
        <span className="font-medium">{m.name}</span>
      </span>
    ),
  },
  { id: "email", header: "Email", cell: (m) => <span className="text-muted-foreground">{m.email}</span> },
  { id: "role", header: "Role", cell: (m) => <Badge variant={m.role === "admin" ? "default" : "secondary"}>{roleLabel(m.role)}</Badge> },
])

const { v } = kit<Invite>()
const inviteDefaults: Invite = { name: "", email: "", role: "viewer" }

// stub: replace with your API (POST /members); the wait shows the submit button's pending state
async function inviteMember(values: Invite): Promise<Member> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  return { ...values, id: crypto.randomUUID() }
}

/** The team: a grid with a role filter, an invite form in a dialog and a reset confirmation. */
export function MembersPage() {
  const [members, setMembers] = useState<Member[]>(SEED)
  const [role, setRole] = useState<string>("all")
  const visible = useMemo(() => (role === "all" ? members : members.filter((m) => m.role === role)), [members, role])
  // the in-memory adapter holds a copy of its rows: a new one per change keeps the grid in step with the state
  const adapter = useMemo(() => createInMemoryAdapter({ initial: visible }), [visible])

  return (
    <ShellPage
      title="Members"
      description={`${members.length} people have access to Acme.`}
      maxWidth="wide"
      actions={
        <>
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
          {/* a fresh form each time it opens; it closes itself after a successful submit */}
          <FormDialog<Invite, Member>
            title="Invite a member"
            description="They get access as soon as you send the invite."
            trigger={
              <Button size="sm">
                <UserPlus />
                Invite member
              </Button>
            }
            form={{ defaultValues: inviteDefaults, validateOn: "blur", revalidateOn: "change" }}
            submitLabel="Send invite"
            onSubmit={inviteMember}
            onSuccess={(member) => setMembers((list) => [...list, member])}
          >
            <TextField name="name" label="Name" placeholder="Erin Walsh" required />
            <TextField name="email" label="Email" type="email" placeholder="erin@example.com" required rules={[v.email("Enter a valid email")]} />
            <SelectField name="role" label="Role" options={ROLES} help={ROLE_HELP} />
          </FormDialog>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <Select items={ROLE_FILTER} value={role} onValueChange={(value) => setRole(String(value ?? "all"))}>
          <SelectTrigger className="w-40" size="sm" aria-label="Filter by role">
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
        <DataGridUIProvider>
          <DataGridProvider adapter={adapter}>
            {/* the rows live in React state here, so the grid's own row editing (reorder, delete, duplicate) is off */}
            <DataGrid columns={columns} selectable={false} enableRowReorder={false} useAdapterDefaults={false} hideCopyHelpers />
          </DataGridProvider>
        </DataGridUIProvider>
      </div>
    </ShellPage>
  )
}
