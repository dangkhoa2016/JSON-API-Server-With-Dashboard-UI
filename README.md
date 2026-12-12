# JSON API Server With Dashboard UI

[![Node 22.x](https://img.shields.io/badge/Node-22.x-339933?style=flat&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Node 24.x](https://img.shields.io/badge/Node-24.x-339933?style=flat&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Node 26.x](https://img.shields.io/badge/Node-26.x-339933?style=flat&logo=node.js&logoColor=white)](https://nodejs.org/)
[![CI](https://github.com/dangkhoa2016/JSON-API-Server-With-Dashboard-UI/actions/workflows/ci.yml/badge.svg)](https://github.com/dangkhoa2016/JSON-API-Server-With-Dashboard-UI/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> 🌐 Language / Ngôn ngữ: **English** | [Tiếng Việt](README.vi.md)

A full-stack CRUD application inspired by [json-server](https://github.com/typicode/json-server) that exposes both a **REST API** and a **tRPC API** over an SQLite database, with a **Vue 3 dashboard UI** for managing 6 resource types: users, posts, comments, albums, photos, and todos.

---

## Quick Start

Use Node.js 22.12 or later and Yarn 4.18.0, as pinned in `packageManager`. Enable Corepack if installed, or install Corepack to run Yarn.

```bash
git clone https://github.com/dangkhoa2016/JSON-API-Server-With-Dashboard-UI.git
cd JSON-API-Server-With-Dashboard-UI
command -v corepack >/dev/null || npm install --global corepack
corepack enable
yarn install --immutable
cp .env.example .env
```

Set the following values in `.env` with your own session secret and admin password.

```dotenv
APP_SECRET=replace-with-a-long-random-value
DATABASE_URL=file:./local.db
ADMIN_USERNAME=admin
ADMIN_PASSWORD=replace-with-your-own-password
CORS_ORIGINS=http://localhost:3000
```

```bash
yarn db:migrate
yarn db:seed
yarn db:seed:settings
yarn db:seed:admin
yarn dev
```

`db:seed` requires network access to JSONPlaceholder. Skip that command to start with empty resource lists.

Open the [dashboard](http://localhost:3000) and sign in with the account from `.env`. Check the API in a second terminal.

```bash
curl -fsS http://localhost:3000/api/health
curl -fsS 'http://localhost:3000/api/posts?_page=1&_limit=3'
```

## Highlights

- **Full Vue 3 SPA dashboard** — 14 components, 8 pages, dark mode, responsive layout, toast notifications, and admin settings panel. Not just an API — a complete management UI.
- **Dual API surface, shared resource logic** — REST (`/api/:resource`) and tRPC (`trpc.json.*`) share resource handlers and the database, with distinct request validation and response contracts.
- **Typed API and dashboard** — TypeScript, tRPC and Zod support typed client calls and runtime request validation.
- **Testing** — Vitest covers the API, database, and interface. Playwright exercises admin and resource workflows in a browser.
- **Drizzle ORM with libSQL** — Local SQLite is the validated storage configuration. Remote libSQL deployments require separate compatibility validation.
- **Multi-tier rate limiting with circuit breaker** — Redis-backed Lua scripting for atomic counting and progressive blocking (5m→20m→1h), with an in-memory LRU fallback (10k entries). Circuit breaker opens after 3 Redis failures (30s); failed rate-limit commands are not replayed. Request cost weighting: GET=1, POST/PUT/PATCH=2, DELETE=3.
- **Docker packaging** — Multi-stage build, non-root user, pending migrations and settings/admin preparation on startup, with optional sample data and environment configuration.
- **Professional developer experience** — Husky pre-commit hooks, commitlint (conventional commits), lint-staged auto-formatting, GitHub Actions CI matrix across Node 22/24/26, automated coverage enforcement (80% threshold), Dependabot dependency updates, Playwright E2E browser tests, and changelog generation.

---

## Technologies Used

| Category      | Technology                                                                                          |
| ------------- | --------------------------------------------------------------------------------------------------- |
| Runtime       | Node.js ≥ 22.12                                                                                        |
| Language      | TypeScript 6                                                                                        |
| HTTP server   | [Hono](https://hono.dev/) + `@hono/node-server`                                                     |
| Type-safe RPC | [tRPC](https://trpc.io/)                                                                            |
| ORM           | [Drizzle](https://orm.drizzle.team/) with libSQL / Turso                                            |
| Frontend      | [Vue 3](https://vuejs.org/), [Vite 8](https://vitejs.dev/), [Vue Router](https://router.vuejs.org/) |
| Async state   | [TanStack Vue Query](https://tanstack.com/query/latest) + `@trpc-vue-query/client`                  |
| Styling       | [Tailwind CSS 4](https://tailwindcss.com/), [Lucide](https://lucide.dev/) icons                     |
| Validation    | [Zod](https://zod.dev/)                                                                             |
| Caching       | Redis via [ioredis](https://github.com/redis/ioredis)                                               |
| Auth          | Argon2 via `@node-rs/argon2`                                                                        |
| Testing       | [Vitest](https://vitest.dev/), `@vue/test-utils`, jsdom, [Playwright](https://playwright.dev/)      |
| CI            | GitHub Actions (matrix: Node 22, 24, 26)                                                            |
| Lint / Format | ESLint, Prettier, commitlint, Husky, lint-staged                                                    |

---

## Architecture

Vue calls tRPC over Hono. REST routes share resource handlers with tRPC and apply REST-specific validation to mutations. The dashboard is a standalone full-stack application; it does not use either companion API as a drop-in backend. See the [technical guide](docs/TECHNICAL.md) for diagrams, project structure, and Redis integration.

## Environment Variables

The [`.env.example`](.env.example) file lists local development settings. Production requires `APP_SECRET`, `DATABASE_URL`, and explicit `CORS_ORIGINS`. Set `ADMIN_USERNAME` and `ADMIN_PASSWORD` when preparing a fresh database. See the [full environment reference](docs/TECHNICAL.md#environment-variables).

## Scripts

| Script                  | Description                                               |
| ----------------------- | --------------------------------------------------------- |
| `yarn dev`              | Start Vite dev server (HMR for both frontend and backend) |
| `yarn build`            | Build frontend (Vite) + bundle server (esbuild)           |
| `yarn start`            | Run production server                                     |
| `yarn test`             | Run all tests                                             |
| `yarn test:watch`       | Run tests in watch mode                                   |
| `yarn test:coverage`    | Run tests with coverage (thresholds: 80/75/80/80)         |
| `yarn test:e2e`         | Run Playwright E2E browser tests                          |
| `yarn lint`             | ESLint                                                    |
| `yarn format`           | Prettier                                                  |
| `yarn check`            | vue-tsc type checking                                     |
| `yarn db:generate`      | Generate Drizzle migrations                               |
| `yarn db:migrate`       | Apply migrations                                          |
| `yarn db:push`          | Push schema directly (disposable databases only)                                      |
| `yarn db:prepare`       | Run compiled seed scripts (Docker entrypoint)             |
| `yarn db:seed`          | Seed main data from JSONPlaceholder                       |
| `yarn db:seed:settings` | Seed settings table                                       |
| `yarn db:seed:admin`    | Seed admin credentials                                    |

---

## API Reference

### REST Endpoints

REST collection requests return a JSON object with `data` for the current page and `total` for the full filtered count. This example uses a seeded database.

```bash
curl -fsS 'http://localhost:3000/api/todos?_page=1&_limit=1'
```

```json
{
  "data": [{"id": 1, "userId": 1, "title": "delectus aut autem", "completed": false}],
  "total": 200
}
```

| Method   | Path                 | Description                                                       |
| -------- | -------------------- | ----------------------------------------------------------------- |
| `GET`    | `/api/:resource`     | List items (`_page`, `_limit`, `_sort`, `_order`, `q`, `*field*`) |
| `GET`    | `/api/:resource/:id` | Get single item                                                   |
| `POST`   | `/api/:resource`     | Create item                                                       |
| `PUT`    | `/api/:resource/:id` | Replace the resource (omitted fields use defaults)                                                      |
| `PATCH`  | `/api/:resource/:id` | Partial update                                                    |
| `DELETE` | `/api/:resource/:id` | Delete item                                                       |

Supported resources: `users`, `posts`, `comments`, `albums`, `photos`, `todos`.

Collection requests default to `DEFAULT_PAGE_SIZE=10` and are bounded by `MAX_PAGE_SIZE=100`. Both settings are configurable. The dashboard requests 25 items per page; keep the maximum at least 25 for the standard UI. REST also accepts `_start` and `_end` offsets. Invalid pagination ranges return HTTP 400, as do non-object JSON bodies; unknown or invalid resource fields return HTTP 422.

Nested collection routes: `/api/users/:id/posts`, `/api/users/:id/albums`, `/api/users/:id/todos`, `/api/posts/:id/comments`, and `/api/albums/:id/photos`. A conflicting foreign-key query returns an empty collection.

The companion standalone APIs return arrays; this dashboard API retains `{ data, total }` and its own admin authentication and tRPC contracts. REST PUT replaces the resource; PATCH and tRPC update are partial. Foreign key and uniqueness conflicts return 409; deleting a missing record returns 404. Dashboard also supports comma-separated multi-column sorting and wildcard filters with `*`; the standalone APIs support one sort column and exact filters. These differences are intentional; the implementations are not interchangeable.

### tRPC Procedures (under `/api/trpc`)

Queries use `GET` and mutations use `POST`. See the [tRPC examples](manual/README.md) for HTTP request encoding.

```typescript
trpc.json.<resource>.list(input: { page?, limit?, sort?, order?, q?, filters? })
trpc.json.<resource>.getById(input: { id })
trpc.json.<resource>.create(input: { ...resourceFields })
trpc.json.<resource>.update(input: { id, data })
trpc.json.<resource>.delete(input: { id })
trpc.json.<resource>.count()
```

### Admin Endpoints

| tRPC procedure             | Description                                             |
| -------------------------- | ------------------------------------------------------- |
| `admin.auth.login`         | Login with username / password                          |
| `admin.auth.verify`        | Verify session (check Authorization header)             |
| `admin.settings.list`      | List all settings (admin) / public settings (non-admin) |
| `admin.settings.update`    | Update a setting                                        |
| `admin.data.seed`          | Re-seed all data from JSONPlaceholder                   |
| `admin.data.resetDatabase` | Clear all data and re-seed                              |

---

## Testing

```bash
# Run all tests (excluding E2E)
yarn test

# Generate a coverage report
yarn test:coverage

# Watch mode
yarn test:watch

# E2E browser tests
yarn test:e2e
```

Vitest covers the API, database, scripts, and interface. Playwright covers admin, CRUD, search, sorting, pagination, and mobile layout. CI requires 80% statements, 75% branches, 80% functions, and 80% lines.

Backend tests use an in-memory SQLite database and seed synthetic data per test. Frontend tests mock tRPC calls, Vue Router, and Lucide icons for isolated component testing. E2E tests start the full application via Vite dev server and run against a real browser.

For Playwright, install Chromium with `yarn playwright install --with-deps chromium` and use a dedicated test database as shown in the [CI E2E setup](.github/workflows/ci.yml). Stop the development server on port 3000 before running the suite.

---

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on our commit message conventions and development workflow.

---

## Production

```bash
yarn start
```

`yarn start` builds the app and starts the server. Set the production variables below and prepare the database before starting a fresh local deployment. The production build compiles the Vue SPA into `dist/`, bundles the server into `dist/boot.js` via esbuild, and compiles seed scripts into `dist/db/prepare.js` via `scripts/build-seeds.sh`.

### Production requirements

| Requirement          | Setting                                                                                                            |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **CORS**             | Set `CORS_ORIGINS` to explicit origins (wildcard `*` is rejected in production)                                    |
| **Secret**           | Set `APP_SECRET` to a strong random value                                                                          |
| **Admin password**   | Set `ADMIN_PASSWORD` (hashed with Argon2 on first seed)                                                            |
| **Redis** (optional) | Set `REDIS_ENABLED=true` and configure `REDIS_HOST`/`REDIS_PORT`/`REDIS_PASSWORD`                                  |
| **Database URL**     | Set `DATABASE_URL` to a writable path (use a Docker volume for persistence)                                        |
| **Trusted proxy**    | If behind a reverse proxy, add its CIDR to `TRUSTED_PROXY_CIDRS` so `X-Forwarded-For` is trusted for rate limiting |

### Docker (from GitHub Packages)

Create `.env.docker.local` with your own `APP_SECRET` and `ADMIN_PASSWORD`, one `KEY=value` per line. The standalone example sets the origin for the dashboard on port 3000.

```bash
docker pull ghcr.io/dangkhoa2016/json-api-server-with-dashboard-ui:latest
docker run -d --name json-api-dashboard \
  -p 127.0.0.1:3000:3000 \
  --env-file .env.docker.local \
  -e DATABASE_URL=file:./data/local.db \
  -e CORS_ORIGINS=http://localhost:3000 \
  -v json-api-dashboard-data:/app/data \
  ghcr.io/dangkhoa2016/json-api-server-with-dashboard-ui:latest
curl -fsS --retry 20 --retry-connrefused http://localhost:3000/api/health
```

Set `APP_SECRET`, `ADMIN_PASSWORD`, and `CORS_ORIGINS` in your shell or in `.env` before running Compose. The default Compose configuration builds from source.

```bash
docker compose up
```

The image uses a multi-stage Node.js 26 Alpine build. On each startup the entrypoint runs `yarn db:prepare` to apply pending migrations and initialize missing settings and the admin account. Set `SEED_DATA_ON_STARTUP=true` to opt into external sample data when all resource tables are empty. With `SKIP_SEED=true`, provide a database with the schema already applied and configure any settings you need. The volume preserves data and the migration history across runs. Back up existing databases before upgrading; invalid foreign keys or duplicate usernames cause migration failure without deleting data.

See the [Docker image guide](docs/DOCKER_IMAGES.md) for tags and deployment configuration.

### Container smoke test

```bash
bash scripts/container-smoke-test.sh <image-tag>
```

Builds the image, verifies runtime artifacts (`dist/boot.js`, `dist/db/prepare.js`), runs a container, waits for `/api/health` to respond within 60 seconds, and cleans up on exit.

### Commit policies

The hook and CI use the same checks for Conventional Commits headers, bulleted bodies, and footers. See the [contribution guide](CONTRIBUTING.md) for syntax and exceptions.

## Manual Testing

Curl scripts are available in `manual/` for verifying both REST and tRPC endpoints:

```bash
bash manual/run-all.sh
```

Results are logged to `manual/output/`.

See [manual/README.md](manual/README.md) for the full script reference and usage details.

### Commit coverage verification

A per-commit coverage tool with a safety fixture harness is in `manual-test-coverage/`:

- **Default** (no arguments): includes every commit from root through `HEAD`.
- **Explicit `BASE HEAD`**: base-exclusive `BASE..HEAD` range (standard Git semantics).
- Run the harness in CI via `yarn test:coverage-verifier`.

```bash
# Verify coverage for all commits from root to HEAD (default, root included)
bash manual-test-coverage/verify-commit-coverage.sh

# Verify BASE..HEAD (BASE excluded)
bash manual-test-coverage/verify-commit-coverage.sh <base-sha> <head-sha>

# Customize threshold, project root, test command, or output directory
bash manual-test-coverage/verify-commit-coverage.sh \
  --threshold 90 \
  --project-root /path/to/repo \
  --test-command "yarn test:coverage" \
  --install \
  --output-dir /tmp/commit-coverage

# Run the fixture harness (isolated, not real project coverage)
yarn test:coverage-verifier
```

**Flags**: `--threshold <n>` (default 80), `--project-root <path>`, `--test-command <cmd>`, `--output-dir <path>` (default `manual-test-coverage/`), `--install` (enable dependency installation). The verifier uses git worktrees to check each commit in isolation without leaving dirty state.

See [docs/TECHNICAL.md](docs/TECHNICAL.md) for detailed architecture, startup and request flows, data model, and implementation notes.

## See also

- [Node.js JSON API Server](https://github.com/dangkhoa2016/Nodejs-JSON-API-Server) — JavaScript REST API built with Node.js built-ins, SQLite, and a custom Redis client.
- [Python JSON API Server](https://github.com/dangkhoa2016/Python-JSON-API-Server) — Python REST API with FastAPI, async SQLAlchemy, and interactive OpenAPI documentation.

## Favicon

The favicon files (`favicon.ico`, `favicon.png`, `favicon.svg`) are based on a [robot sticker](public/license.md) by Stickers - Flaticon.

## License

[MIT](LICENSE) — Copyright (c) 2026 Đăng Khoa &lt;i.am@dangkhoa.dev&gt;
