// pnpm kitora:update [tag]: move every @kitora/* dependency to one snapshot of github.com/kitorajs/packages, then
// install. Without a tag it takes the newest snapshot (the tag on the head of the packages repository's main branch).
// Every @kitora/* entry gets the same tag, so the app never mixes two builds of a package.
import { execFileSync } from "node:child_process"
import { readFileSync, writeFileSync } from "node:fs"

const REPO = "https://github.com/kitorajs/packages.git"
const SPEC = /^github:kitorajs\/packages#(?:[^&]+&)?path:\/([a-z0-9-]+)$/
const TAG = /^snap-\d{8}-[0-9a-f]{7}(?:-\d+)?$/

/** The newest snapshot: the tag that points at main's head commit. */
function newestTag() {
  const refs = execFileSync("git", ["ls-remote", REPO, "refs/heads/main", "refs/tags/snap-*"], { encoding: "utf8" })
    .trim()
    .split("\n")
    .map((line) => line.split("\t"))
  const head = refs.find(([, ref]) => ref === "refs/heads/main")?.[0]
  const tag = refs.find(([sha, ref]) => sha === head && ref.startsWith("refs/tags/"))?.[1]?.slice("refs/tags/".length)
  if (!tag) throw new Error(`kitora:update: no snapshot tag on the head of ${REPO}`)
  return tag
}

const tag = process.argv[2] ?? newestTag()
if (!TAG.test(tag)) throw new Error(`kitora:update: "${tag}" is not a snapshot tag (snap-YYYYMMDD-<sha>)`)

const path = new URL("../package.json", import.meta.url)
const pj = JSON.parse(readFileSync(path, "utf8"))
let changed = 0
for (const field of ["dependencies", "devDependencies"]) {
  for (const [name, spec] of Object.entries(pj[field] ?? {})) {
    const dir = SPEC.exec(spec)?.[1]
    if (!dir) continue
    const next = `github:kitorajs/packages#${tag}&path:/${dir}`
    if (next !== spec) changed++
    pj[field][name] = next
  }
}
writeFileSync(path, `${JSON.stringify(pj, null, 2)}\n`)
console.log(changed ? `kitora:update: ${changed} @kitora/* dependencies now at ${tag}; installing` : `kitora:update: already at ${tag}`)
// the lockfile has to follow the new tags, also where CI=1 makes pnpm default to a frozen lockfile
if (changed) execFileSync("pnpm", ["install", "--no-frozen-lockfile"], { stdio: "inherit", cwd: new URL("..", import.meta.url) })
