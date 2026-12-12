# JSON API Server With Dashboard UI

[![Node 22.x](https://img.shields.io/badge/Node-22.x-339933?style=flat&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Node 24.x](https://img.shields.io/badge/Node-24.x-339933?style=flat&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Node 26.x](https://img.shields.io/badge/Node-26.x-339933?style=flat&logo=node.js&logoColor=white)](https://nodejs.org/)
[![CI](https://github.com/dangkhoa2016/JSON-API-Server-With-Dashboard-UI/actions/workflows/ci.yml/badge.svg)](https://github.com/dangkhoa2016/JSON-API-Server-With-Dashboard-UI/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> 🌐 Language / Ngôn ngữ: [English](README.md) | **Tiếng Việt**

Một ứng dụng CRUD full-stack lấy cảm hứng từ [json-server](https://github.com/typicode/json-server), cung cấp cả **REST API** và **tRPC API** trên nền SQLite, kèm **giao diện Vue 3** để quản lý 6 loại tài nguyên: users, posts, comments, albums, photos, và todos.

---

## Bắt đầu nhanh

Dùng Node.js từ 22.12 và Yarn 4.18.0 theo `packageManager`. Bật Corepack nếu đã cài, hoặc cài Corepack trước khi dùng Yarn.

```bash
git clone https://github.com/dangkhoa2016/JSON-API-Server-With-Dashboard-UI.git
cd JSON-API-Server-With-Dashboard-UI
command -v corepack >/dev/null || npm install --global corepack
corepack enable
yarn install --immutable
cp .env.example .env
```

Sửa các giá trị sau trong `.env` và chọn bí mật riêng cho phiên đăng nhập và tài khoản quản trị.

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

Lệnh `db:seed` cần truy cập JSONPlaceholder để nạp dữ liệu mẫu. Bỏ qua lệnh này khi muốn bắt đầu với danh sách trống.

Mở [dashboard](http://localhost:3000) và dùng tài khoản trong `.env` để đăng nhập. Kiểm tra API trong terminal thứ hai.

```bash
curl -fsS http://localhost:3000/api/health
curl -fsS 'http://localhost:3000/api/posts?_page=1&_limit=3'
```

## Điểm nổi bật

- **Giao diện Vue 3 SPA hoàn chỉnh** — 14 components, 8 trang, chế độ tối, bố cục responsive, thông báo toast, và bảng quản trị settings. Không chỉ là API — một giao diện quản lý trọn vẹn.
- **Hai mặt API, dùng chung logic tài nguyên** — REST (`/api/:resource`) và tRPC (`trpc.json.*`) dùng chung resource handlers và database, với cơ chế validation và contract phản hồi riêng.
- **API và Dashboard có kiểu dữ liệu** — TypeScript, tRPC và Zod hỗ trợ client calls có kiểu và validation request tại runtime.
- **Kiểm thử** — Vitest kiểm tra API, cơ sở dữ liệu và giao diện. Playwright kiểm tra luồng quản trị và tài nguyên trong trình duyệt.
- **Drizzle ORM với libSQL** — SQLite cục bộ là cấu hình lưu trữ đã được kiểm chứng. Triển khai libSQL từ xa cần xác minh tương thích riêng.
- **Giới hạn tần suất đa tầng với circuit breaker** — Lua script nguyên tử trên Redis, chặn tăng dần (5 phút → 20 phút → 1 giờ), dự phòng bằng bộ nhớ LRU (10.000 mục). Circuit breaker mở sau 3 lỗi Redis (30 giây); không gửi lại lệnh rate-limit đã lỗi. Chi phí theo phương thức: GET=1, POST/PUT/PATCH=2, DELETE=3.
- **Đóng gói Docker** — Build đa tầng, chạy với user không phải root, áp dụng migration còn thiếu và chuẩn bị cấu hình/tài khoản quản trị khi khởi động, dữ liệu mẫu tùy chọn và cấu hình qua biến môi trường.
- **Trải nghiệm phát triển chuyên nghiệp** — Husky pre-commit hooks, commitlint (conventional commits), lint-staged tự động định dạng code, GitHub Actions CI ma trận trên Node 22/24/26, tự động kiểm tra coverage (ngưỡng 80%), Dependabot cập nhật dependency, Playwright E2E browser tests, và sinh changelog.

---

## Công nghệ sử dụng

| Danh mục         | Công nghệ                                                                                           |
| ---------------- | --------------------------------------------------------------------------------------------------- |
| Runtime          | Node.js ≥ 22.12                                                                                        |
| Ngôn ngữ         | TypeScript 6                                                                                        |
| HTTP server      | [Hono](https://hono.dev/) + `@hono/node-server`                                                     |
| RPC an toàn kiểu | [tRPC](https://trpc.io/)                                                                            |
| ORM              | [Drizzle](https://orm.drizzle.team/) với libSQL / Turso                                             |
| Frontend         | [Vue 3](https://vuejs.org/), [Vite 8](https://vitejs.dev/), [Vue Router](https://router.vuejs.org/) |
| Async state      | [TanStack Vue Query](https://tanstack.com/query/latest) + `@trpc-vue-query/client`                  |
| Giao diện        | [Tailwind CSS 4](https://tailwindcss.com/), icon [Lucide](https://lucide.dev/)                      |
| Xác thực         | [Zod](https://zod.dev/)                                                                             |
| Cache            | Redis qua [ioredis](https://github.com/redis/ioredis)                                               |
| Bảo mật          | Argon2 qua `@node-rs/argon2`                                                                        |
| Kiểm thử         | [Vitest](https://vitest.dev/), `@vue/test-utils`, jsdom, [Playwright](https://playwright.dev/)      |
| CI               | GitHub Actions (ma trận: Node 22, 24, 26)                                                           |
| Lint / Format    | ESLint, Prettier, commitlint, Husky, lint-staged                                                    |

---

## Kiến trúc

Vue gọi tRPC qua Hono. Các route REST dùng chung resource handlers với tRPC và áp dụng validation riêng cho thao tác ghi REST. Xem [tài liệu kỹ thuật](docs/TECHNICAL.vi.md) để biết sơ đồ, cấu trúc thư mục và cách kết nối Redis.

Dashboard là ứng dụng full-stack độc lập; không thể thay backend bằng một trong hai API đồng hành chỉ bằng cách đổi URL.

## Biến môi trường

Tệp [`.env.example`](.env.example) liệt kê cấu hình phát triển. Production cần `APP_SECRET`, `DATABASE_URL` và `CORS_ORIGINS` tường minh. Khi chuẩn bị một cơ sở dữ liệu mới, đặt `ADMIN_USERNAME` và `ADMIN_PASSWORD`. Xem [bảng biến đầy đủ](docs/TECHNICAL.vi.md#biến-môi-trường).

## Scripts

| Script                  | Mô tả                                                 |
| ----------------------- | ----------------------------------------------------- |
| `yarn dev`              | Chạy Vite dev server (HMR cho cả frontend và backend) |
| `yarn build`            | Build frontend (Vite) + bundle server (esbuild)       |
| `yarn start`            | Chạy server production                                |
| `yarn test`             | Chạy tất cả tests                                     |
| `yarn test:watch`       | Chạy tests ở chế độ watch                             |
| `yarn test:coverage`    | Chạy tests với coverage (ngưỡng: 80/75/80/80)         |
| `yarn test:e2e`         | Chạy Playwright E2E browser tests                     |
| `yarn lint`             | ESLint                                                |
| `yarn format`           | Prettier                                              |
| `yarn check`            | vue-tsc kiểm tra kiểu                                 |
| `yarn db:generate`      | Sinh migration Drizzle                                |
| `yarn db:migrate`       | Áp dụng migration                                     |
| `yarn db:push`          | Đẩy schema trực tiếp (chỉ database thử nghiệm)                                  |
| `yarn db:prepare`       | Chạy seed scripts đã biên dịch (Docker entrypoint)    |
| `yarn db:seed`          | Nạp dữ liệu từ JSONPlaceholder                        |
| `yarn db:seed:settings` | Nạp bảng settings                                     |
| `yarn db:seed:admin`    | Nạp thông tin admin                                   |

---

## API Reference

### REST Endpoints

Danh sách qua REST trả về đối tượng JSON gồm `data` cho trang hiện tại và `total` cho tổng số mục khớp bộ lọc. Ví dụ sau dùng cơ sở dữ liệu đã nạp dữ liệu mẫu.

```bash
curl -fsS 'http://localhost:3000/api/todos?_page=1&_limit=1'
```

```json
{
  "data": [{"id": 1, "userId": 1, "title": "delectus aut autem", "completed": false}],
  "total": 200
}
```

| Method   | Path                 | Mô tả                                                            |
| -------- | -------------------- | ---------------------------------------------------------------- |
| `GET`    | `/api/:resource`     | Danh sách (`_page`, `_limit`, `_sort`, `_order`, `q`, `*field*`) |
| `GET`    | `/api/:resource/:id` | Lấy một mục                                                      |
| `POST`   | `/api/:resource`     | Tạo mới                                                          |
| `PUT`    | `/api/:resource/:id` | Thay thế bản ghi (trường bị bỏ qua dùng giá trị mặc định)                                                 |
| `PATCH`  | `/api/:resource/:id` | Cập nhật một phần                                                |
| `DELETE` | `/api/:resource/:id` | Xóa                                                              |

Tài nguyên hỗ trợ: `users`, `posts`, `comments`, `albums`, `photos`, `todos`.

Request lấy danh sách mặc định dùng `DEFAULT_PAGE_SIZE=10` và tối đa `MAX_PAGE_SIZE=100`. Cả hai có thể cấu hình. Dashboard yêu cầu 25 mục mỗi trang; giữ giới hạn tối đa ít nhất 25 cho giao diện chuẩn. REST cũng hỗ trợ offset `_start` và `_end`. Khoảng phân trang không hợp lệ và body JSON không phải object trả HTTP 400; trường không xác định hoặc sai kiểu dữ liệu trả HTTP 422.

Các route lồng nhau: `/api/users/:id/posts`, `/api/users/:id/albums`, `/api/users/:id/todos`, `/api/posts/:id/comments` và `/api/albums/:id/photos`. Query khóa ngoại mâu thuẫn với tài nguyên cha trả danh sách rỗng.

Hai API độc lập trả mảng; API Dashboard giữ cấu trúc `{ data, total }`, cơ chế xác thực quản trị và contract tRPC riêng. REST PUT thay thế bản ghi; PATCH và tRPC update cập nhật từng phần. Xung đột khóa ngoại hoặc tính duy nhất trả 409; xóa bản ghi không tồn tại trả 404. Dashboard còn hỗ trợ sắp xếp nhiều cột phân tách bằng dấu phẩy và bộ lọc ký tự đại diện `*`; hai API độc lập hỗ trợ một cột sắp xếp và bộ lọc chính xác. Các khác biệt này có chủ đích; không thể thay thế trực tiếp các bản triển khai.

### tRPC Procedures (dưới `/api/trpc`)

Các truy vấn dùng `GET` và thao tác ghi dùng `POST`. Xem [các ví dụ tRPC](manual/README.vi.md) để biết cách mã hóa tham số trong yêu cầu HTTP.

```typescript
trpc.json.<resource>.list(input: { page?, limit?, sort?, order?, q?, filters? })
trpc.json.<resource>.getById(input: { id })
trpc.json.<resource>.create(input: { ...resourceFields })
trpc.json.<resource>.update(input: { id, data })
trpc.json.<resource>.delete(input: { id })
trpc.json.<resource>.count()
```

### Admin Endpoints

| tRPC procedure             | Mô tả                                                       |
| -------------------------- | ----------------------------------------------------------- |
| `admin.auth.login`         | Đăng nhập với username / password                           |
| `admin.auth.verify`        | Xác minh session (kiểm tra Authorization header)            |
| `admin.settings.list`      | Danh sách settings (admin) / settings công khai (non-admin) |
| `admin.settings.update`    | Cập nhật một setting                                        |
| `admin.data.seed`          | Nạp lại toàn bộ dữ liệu từ JSONPlaceholder                  |
| `admin.data.resetDatabase` | Xóa và nạp lại toàn bộ dữ liệu                              |

---

## Kiểm thử

```bash
# Chạy tất cả tests (không bao gồm E2E)
yarn test

# Tạo báo cáo độ bao phủ
yarn test:coverage

# Chế độ watch
yarn test:watch

# E2E browser tests
yarn test:e2e
```

Vitest kiểm tra API, cơ sở dữ liệu, script và giao diện. Playwright kiểm tra quản trị, CRUD, tìm kiếm, sắp xếp, phân trang và giao diện mobile. CI yêu cầu độ bao phủ lần lượt là 80% câu lệnh, 75% nhánh, 80% hàm và 80% dòng.

Backend tests dùng SQLite trong bộ nhớ (`:memory:`) và nạp dữ liệu tổng hợp mỗi test. Frontend tests giả lập tRPC calls, Vue Router, và Lucide icons để kiểm thử component độc lập. E2E tests khởi động toàn bộ ứng dụng qua Vite dev server và chạy trên trình duyệt thật.

Để chạy Playwright, cài Chromium bằng `yarn playwright install --with-deps chromium` và dùng cơ sở dữ liệu kiểm thử riêng theo [cấu hình E2E trong CI](.github/workflows/ci.yml). Dừng máy chủ phát triển ở cổng 3000 trước khi chạy bộ kiểm thử.

---

## Đóng góp

Vui lòng đọc [CONTRIBUTING.vi.md](CONTRIBUTING.vi.md) để biết chi tiết về các quy tắc thông báo commit và quy trình phát triển.

---

## Production

```bash
yarn start
```

`yarn start` build ứng dụng rồi khởi động máy chủ. Đặt các biến production bên dưới và chuẩn bị cơ sở dữ liệu trước lần chạy đầu. Bản build đặt giao diện trong `dist/public/`, máy chủ trong `dist/boot.js` và script chuẩn bị cơ sở dữ liệu trong `dist/db/prepare.js`.

### Yêu cầu production

| Yêu cầu                | Thiết lập                                                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **CORS**               | Đặt `CORS_ORIGINS` thành origin cụ thể (wildcard `*` bị từ chối trong production)                                          |
| **Secret**             | Đặt `APP_SECRET` thành giá trị ngẫu nhiên mạnh                                                                             |
| **Mật khẩu admin**     | Đặt `ADMIN_PASSWORD` (được băm Argon2 khi seed lần đầu)                                                                    |
| **Redis** (tùy chọn)   | Đặt `REDIS_ENABLED=true` và cấu hình `REDIS_HOST`/`REDIS_PORT`/`REDIS_PASSWORD`                                            |
| **Database URL**       | Đặt `DATABASE_URL` thành đường dẫn có thể ghi (dùng Docker volume để lưu trữ)                                              |
| **Proxy đáng tin cậy** | Nếu đứng sau reverse proxy, thêm CIDR của nó vào `TRUSTED_PROXY_CIDRS` để `X-Forwarded-For` được tin cậy cho rate limiting |

### Docker (từ GitHub Packages)

Tạo `.env.docker.local` chứa `APP_SECRET` và `ADMIN_PASSWORD` của bạn, mỗi dòng theo dạng `KEY=value`. Lệnh chạy độc lập dưới đây đặt origin cho dashboard tại cổng 3000.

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

Đặt `APP_SECRET`, `ADMIN_PASSWORD` và `CORS_ORIGINS` trong môi trường shell hoặc tệp `.env` trước khi chạy Compose. Cấu hình Compose mặc định build từ mã nguồn.

```bash
docker compose up
```

Image dùng Node.js 26 Alpine với build nhiều giai đoạn. Mỗi lần khởi động, entrypoint chạy `yarn db:prepare` để áp dụng migration còn thiếu, khởi tạo cấu hình và tài khoản quản trị chưa có. Đặt `SEED_DATA_ON_STARTUP=true` nếu muốn tải dữ liệu mẫu bên ngoài khi tất cả bảng tài nguyên đều trống. Nếu dùng `SKIP_SEED=true`, hãy cung cấp cơ sở dữ liệu đã có schema và tự chuẩn bị các cài đặt cần dùng. Volume giữ lại dữ liệu và lịch sử migration qua các lần chạy. Sao lưu cơ sở dữ liệu hiện có trước khi nâng cấp; khóa ngoại không hợp lệ hoặc username trùng lặp khiến migration thất bại mà không xóa dữ liệu.

Xem [hướng dẫn image Docker](docs/DOCKER_IMAGES.vi.md) để chọn tag và cấu hình triển khai.

### Kiểm thử container

```bash
bash scripts/container-smoke-test.sh <image-tag>
```

Build image, kiểm tra artifacts runtime (`dist/boot.js`, `dist/db/prepare.js`), chạy container, đợi `/api/health` phản hồi trong 60 giây, và dọn dẹp khi thoát.

### Chính sách commit

Hook và CI dùng cùng bộ kiểm tra tiêu đề Conventional Commits, phần thân dạng bullet và footer. Xem [quy tắc đóng góp](CONTRIBUTING.vi.md) để biết cú pháp và trường hợp ngoại lệ.

## Kiểm thử thủ công

Script curl có sẵn trong `manual/` để kiểm tra cả REST và tRPC endpoints:

```bash
bash manual/run-all.sh
```

Kết quả được ghi vào `manual/output/`.

Xem [manual/README.vi.md](manual/README.vi.md) để biết chi tiết các script và cách sử dụng.

### Kiểm tra coverage commit

Công cụ kiểm tra coverage từng commit và safety fixture harness có sẵn trong `manual-test-coverage/`:

- **Mặc định** (không tham số): bao gồm mọi commit từ root đến `HEAD`.
- **Explicit `BASE HEAD`**: range `BASE..HEAD` theo chuẩn Git (base-exclusive).
- Chạy harness trong CI qua `yarn test:coverage-verifier`.

```bash
# Kiểm tra coverage từ root đến HEAD (mặc định, root được bao gồm)
bash manual-test-coverage/verify-commit-coverage.sh

# Kiểm tra BASE..HEAD (BASE bị loại trừ)
bash manual-test-coverage/verify-commit-coverage.sh <base-sha> <head-sha>

# Tùy chỉnh ngưỡng, thư mục dự án, lệnh test, hoặc thư mục output
bash manual-test-coverage/verify-commit-coverage.sh \
  --threshold 90 \
  --project-root /path/to/repo \
  --test-command "yarn test:coverage" \
  --install \
  --output-dir /tmp/commit-coverage

# Chạy fixture harness (độc lập, không phải coverage dự án thật)
yarn test:coverage-verifier
```

**Cờ**: `--threshold <n>` (mặc định 80), `--project-root <path>`, `--test-command <cmd>`, `--output-dir <path>` (mặc định `manual-test-coverage/`), `--install` (bật cài đặt dependencies). Công cụ dùng git worktrees để kiểm tra từng commit riêng lẻ mà không làm thay đổi trạng thái hiện tại.

Xem [docs/TECHNICAL.vi.md](docs/TECHNICAL.vi.md) để biết kiến trúc chi tiết, luồng khởi động và xử lý yêu cầu, mô hình dữ liệu, và ghi chú triển khai.

## Tham khảo

- [Node.js JSON API Server](https://github.com/dangkhoa2016/Nodejs-JSON-API-Server) — API REST viết bằng JavaScript, dùng thư viện chuẩn của Node.js, SQLite và Redis client tự triển khai.
- [Python JSON API Server](https://github.com/dangkhoa2016/Python-JSON-API-Server) — API REST viết bằng Python, dùng FastAPI, SQLAlchemy bất đồng bộ và tài liệu OpenAPI tương tác.

## Favicon

Các file favicon (`favicon.ico`, `favicon.png`, `favicon.svg`) được dựa trên [robot sticker](public/license.md) bởi Stickers - Flaticon.

## Giấy phép

[MIT](LICENSE) — Copyright (c) 2026 Đăng Khoa &lt;i.am@dangkhoa.dev&gt;
