import { CheckCircle2, Download, GitPullRequest, UserPlus, Users } from "lucide-react"
import { AreaChart, ChartConfigProvider } from "@kitora/charts"
import { StatCard, Timeline, type TimelineEvent } from "@kitora/display"
import { ShellPage } from "@kitora/shell"
import { Button } from "@kitora/ui/button"

// Sample data: replace with your API. Days are UTC midnights, so every reader sees the same dates.
const day = (d: number) => new Date(Date.UTC(2026, 10, d))
const VISITS = [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25].map((d, i) => ({ day: day(d), web: 820 + i * 38 + (i % 3) * 60, mobile: 410 + i * 22 + (i % 4) * 30 }))

const METRICS = [
  { label: "Active users", value: "12,904", current: 12904, previous: 12640, delta: "+2.1%", series: [20, 19, 21, 22, 21, 23, 24, 24, 26, 25, 27, 28] },
  { label: "Monthly revenue", value: "$84,210", current: 84210, previous: 79140, delta: "+6.4%", series: [12, 14, 13, 16, 18, 17, 20, 22, 21, 23, 25, 26] },
  { label: "Churn", value: "1.8%", current: 1.8, previous: 2.1, delta: "-0.3 pt", invert: true, series: [9, 8, 9, 7, 7, 6, 6, 5, 6, 5, 5, 4] },
  { label: "Avg. response", value: "212 ms", current: 212, previous: 194, delta: "+18 ms", invert: true, series: [8, 9, 8, 10, 11, 10, 12, 13, 12, 13, 14, 14] },
]

const strong = (text: string) => <span className="font-medium text-foreground">{text}</span>
const ACTIVITY: readonly TimelineEvent[] = [
  { id: "1", actor: "Alice Moreau", title: <>invited {strong("erin@example.com")}</>, timeLabel: "just now", icon: <UserPlus />, tone: "success" },
  { id: "2", actor: "Bob Tanaka", title: <>merged {strong("#412 billing page")}</>, timeLabel: "14m ago", icon: <GitPullRequest /> },
  { id: "3", actor: "Carol Nguyen", title: <>closed {strong("the October invoices")}</>, timeLabel: "1h ago", icon: <CheckCircle2 />, tone: "success" },
  { id: "4", actor: "Dan Okafor", title: <>joined {strong("Acme")}</>, timeLabel: "3h ago", icon: <Users /> },
]

/** The overview: headline numbers with sparklines, traffic over two weeks and recent activity. */
export function DashboardPage() {
  return (
    <ShellPage
      title="Dashboard"
      description="How Acme is doing this month."
      maxWidth="wide"
      actions={
        <Button variant="outline" size="sm">
          <Download />
          Export
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {METRICS.map((m) => (
            <StatCard.Root key={m.label}>
              <StatCard.Label>{m.label}</StatCard.Label>
              <StatCard.Value chart={<StatCard.Sparkline values={m.series} invert={m.invert} width={72} height={28} />}>{m.value}</StatCard.Value>
              <StatCard.Trend current={m.current} previous={m.previous} invert={m.invert} format={() => m.delta} className="mt-1.5" />
              <StatCard.Footnote>vs. last month</StatCard.Footnote>
            </StatCard.Root>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <section className="rounded-lg border border-border bg-card p-4 lg:col-span-2">
            <ChartConfigProvider timeZone="UTC">
              <AreaChart
                title="Visits"
                description="Web and mobile, last 14 days"
                stacked
                data={VISITS}
                x={(d) => d.day}
                series={[
                  { key: "web", label: "Web", value: (d) => d.web },
                  { key: "mobile", label: "Mobile", value: (d) => d.mobile },
                ]}
              />
            </ChartConfigProvider>
          </section>
          <section className="rounded-lg border border-border bg-card p-4">
            <h2 className="mb-3 text-sm font-semibold tracking-tight">Activity</h2>
            <Timeline label="Recent activity" density="compact" events={ACTIVITY} />
          </section>
        </div>
      </div>
    </ShellPage>
  )
}
