# Flaregate dogfood — `fg-lane-temp-email`

Pin: [`e7fc5df`](https://github.com/kanchingyg/flaregate/commit/e7fc5df)  
Target fork: `kanchingyg/cloudflare_temp_email` (not upstream)

## Verdict: **PARTIAL**

| Item | Result |
|------|--------|
| Suitable | **yes** — Cloudflare Worker (Hono) + D1 + wrangler template + Email Worker |
| Init | **ok** (after root `package.json` shim) |
| check fail→pass | **ok** (on `fg-dogfood.ts` harness) |
| ship | **ok** with `security: "warn"` + local `worker/wrangler.toml`; default `security: "error"` **fails** |
| bunx private pin | **broken** (GitHub tarball 404) |

## Suitability

Yes. `worker/` is a real Workers/Hono/D1 app (`wrangler.toml.template`, email handler, cron). Not a pure library.

## Init outcome

- `bunx github:kanchingyg/flaregate#e7fc5df` → **404** (private repo tarball API).
- Cloned pin locally; `node dist/cli.js init --ref e7fc5df` from git root.
- **Blocked once:** `flaregate init: no package.json in the repo root` (packages only under `worker/`, `frontend/`, …).
- Added thin root `package.json` + `tsconfig.json` + `flaregate.config.json`.
- Init installed via **npm** first (no lockfile yet); reinstalled with **bun** → `bun.lock`.
- Wrote `biome.json` (baselined), AGENTS block, `.claude` stop hook, `*.bak` gitignore.
- No legacy GHA workflow to migrate.
- `vitest.config.ts` skipped (no root `wrangler.toml`; Worker config is a **gitignored** `wrangler.toml` + tracked `.template`).

## check fail→pass

1. Worker has many pre-existing `tsc` errors under TS7 strict (repo gates with **ESLint**, not `tsc`). Full-project typecheck cannot go green without a large fix.
2. Dogfood harness: root `tsconfig` includes only `fg-dogfood.ts`; config points `wranglerConfigs` at `worker/wrangler.toml` (local copy from template).
3. `bun run flaregate -- mark-green` → last-green `eb0d6ea`.
4. Intentional break (`string` → `number`) → compact fail:

   ```
   ── tsc ✗ ──
   fg-dogfood.ts(3,9): error TS2322: Type 'string' is not assignable to type 'number'.
   flaregate check ✗ … tsc ✗ …
   ```

5. Revert → `flaregate check ✓`.

## ship outcome

- With `security: "warn"` and local `worker/wrangler.toml`: **pass** (security findings shown; dry-run ✓ when enabled).
- Default `security: "error"`: **fail** on D1 `prepare()` string-building findings + module-level mutable cache (real product patterns / possible false positives).
- No Workers secrets invented; `verify` / live deploy not attempted.

## Friction / bugs

1. **Private `bunx github:…#sha` 404** — uses API tarball, ignores git credentials; dogfood used a local clone.
2. **Requires root `package.json`** — monorepo with only nested packages cannot `init` until a shim exists.
3. **`wrangler.toml` gitignored**; only `.template` tracked — auto-discovery / init vitest path miss the Worker; need `wranglerConfigs` + local copy for dry-run.
4. **`bun run -s flaregate -- check`** (init’s default scripts) printed Bun help / failed when the script was a `node …/cli.js` path; dropping `-s` worked.
5. Init chose **npm** without a lockfile; bun preferred after the fact.
6. Root Biome vs Worker **ESLint** — init at root does not see `worker/eslint.config.js`.
7. Pre-existing Worker **tsc debt** forces a narrowed typecheck surface for a green gate.
8. Default **security** blocks `ship` on existing D1 dynamic SQL helpers.

## Commands used

```sh
node /agent/repos/flaregate/dist/cli.js init --ref e7fc5df
bun run flaregate -- plan
bun run flaregate -- mark-green
bun run check   # after fixing scripts to drop nested -s
bun run ship
```
