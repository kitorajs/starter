import { CheckCircle2 } from "lucide-react"
import { SelectField, SwitchField, TextareaField, TextField } from "@kitora/form/fields"
import { kit } from "@kitora/form/core"
import { Form, useForm } from "@kitora/form/react"
import { ShellPage } from "@kitora/shell"
import { buttonVariants } from "@kitora/ui/button"
import type { ReactNode } from "react"

interface Profile {
  name: string
  email: string
  bio: string
  timezone: string
  weeklyDigest: boolean
  productNews: boolean
}

const defaultValues: Profile = { name: "Alice Moreau", email: "alice@example.com", bio: "", timezone: "Europe/Paris", weeklyDigest: true, productNews: false }
const TIMEZONES = [
  { value: "America/New_York", label: "New York (UTC−05:00)" },
  { value: "Europe/London", label: "London (UTC+00:00)" },
  { value: "Europe/Paris", label: "Paris (UTC+01:00)" },
  { value: "Asia/Tokyo", label: "Tokyo (UTC+09:00)" },
]
const { v } = kit<Profile>()

// stub: replace with your API (PATCH /me)
async function saveProfile(values: Profile): Promise<Profile> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  return values
}

/** One carded group of settings: a heading and its fields. */
function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 rounded-lg border border-border bg-card p-5 md:grid-cols-[14rem_1fr]">
      <div>
        <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 text-[13px] text-muted-foreground">{description}</p>
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  )
}

/** The account settings: a form engine form in carded sections, saved with one button. */
export function SettingsPage() {
  const form = useForm<Profile, Profile, Profile>({ defaultValues, validateOn: "blur", revalidateOn: "change" })
  return (
    <ShellPage title="Settings" description="Your profile and how Acme keeps in touch." maxWidth="narrow">
      <Form form={form} onSubmit={saveProfile} className="flex flex-col gap-4">
        <Section title="Profile" description="How other members see you.">
          <TextField name="name" label="Name" required />
          <TextField name="email" label="Email" type="email" required rules={[v.email("Enter a valid email")]} />
          <TextareaField name="bio" label="About you" rows={3} placeholder="A line or two for your teammates" />
        </Section>
        <Section title="Preferences" description="Where you are and what we send you.">
          <SelectField name="timezone" label="Time zone" options={TIMEZONES} />
          <SwitchField name="weeklyDigest" label="Weekly digest" description="A summary of the workspace every Monday." />
          <SwitchField name="productNews" label="Product news" description="New features, about once a month." />
        </Section>
        <div className="flex items-center justify-end gap-3">
          <Form.Status<Profile>
            success={() => (
              <span className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground">
                <CheckCircle2 className="size-4 text-success" />
                Saved
              </span>
            )}
          />
          <Form.Submit className={buttonVariants({ size: "sm" })} pendingLabel="Saving…">
            Save changes
          </Form.Submit>
        </div>
      </Form>
    </ShellPage>
  )
}
