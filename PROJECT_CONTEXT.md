# PROJECT_CONTEXT.md — HELM (Agency OS)

> **Purpose of this file.** Complete handoff context for another Claude model (or engineer) picking up this repository cold. It captures what the product is, how it got here, every architectural and design decision with its reasoning, what works, what doesn't, what was verified vs. assumed, and what to do next. Written 2026-12. Read this *before* touching code.

---

## 0. Read this first — critical context for an AI agent

These five facts will save you hours and prevent repeating mistakes already made:

1. **You almost certainly cannot compile the backend.** The agent sandbox has **JDK 11**, the project targets **Java 21**, `sudo` is blocked, and **Maven Central is unreachable** (`curl` → `000`; the Maven wrapper cannot even bootstrap itself). `./mvnw` will fail. **The Docker build is the only real Java compiler for this project** — a backend compile error surfaces during `docker compose build backend`.
2. **"It compiles" ≠ "it works."** A previous session repeatedly reported Angular builds passing and called that "verified." The app was simultaneously rendering completely unstyled in the browser (see §15, CSP/Critters bug). **Never describe something as verified unless you have looked at it running.**
3. **The frontend `node_modules` in the repo is built for macOS.** The user runs `npm install` on a Mac; the agent sandbox is Linux. Running `ng build` against the mounted `node_modules` fails with an esbuild platform error. **Workaround:** copy `src/`, `angular.json`, `tsconfig*.json`, `package.json`, `package-lock.json` to a temp dir (e.g. `/tmp/fe`), run `npm ci` there, build there. Do **not** run `npm ci` in the mounted folder — it would replace the user's macOS binaries and break their local build.
4. **To view the running app in the browser pane, use `http://127.0.0.1:8081` — NOT `localhost:8081`.** `localhost` is refused; `127.0.0.1` works. You must call `request_access` for the URL first.
5. **The user cannot be assumed to have rebuilt Docker.** Images are snapshots. Source edits do nothing until `docker compose build <service>`. Several rounds were lost to diagnosing "bugs" that were just a stale image. Always verify what the *container* is serving before diagnosing.

**Demo credentials:** username `rishabh`, password `password` (seeded by migration; top-level Manager).
**Public demo share link:** `http://localhost:8081/share/shr_demo_acme_0001`

---

## 1. Project overview

### What it is now
**HELM** — an **"Agency OS" for digital marketing agencies**. An agency manages multiple **clients**; each client gets **live marketing dashboards** built from a connector-agnostic **metric store**, shareable as a **white-label public link**, with **scheduled email reports** and **PDF export**. Sitting underneath is the original **task/team layer** (tasks, assignees, a Manager › Team Lead › Worker hierarchy), which is the product's actual differentiator.

### The core thesis (why this product exists)
Market research (see §3 journey, step 7) found:
- Agencies lose **2–10 hours per week** to manual report building (export GA4 → export Ads → paste into deck → screenshot → send PDF).
- **Data fragmentation is the #1 reported pain**; ROI/attribution is the #1 challenge for ~33% of marketers.
- Agencies explicitly ask for **"workflow and project management integrated with reporting"** — and almost no reporting tool offers it.

**The wedge:** reporting tools (AgencyAnalytics, Databox, Whatagraph) don't do project management. PM tools (Asana, ClickUp) don't do client marketing reporting. HELM already *was* the PM half, so adding client reporting on the same foundation produces something genuinely differentiated — the one place an agency runs client work **and** shows clients results.

**Deliberately NOT competing** with general BI (Zoho Analytics / Power BI / Tableau / Looker / Metabase): the low end is saturated by *free* tools (Looker Studio, Metabase OSS) and the high end needs a data-engineering org. No room.

### Positioning / copy
- Tagline: **"Client reporting that builds itself."**
- Eyebrow: `FOR DIGITAL MARKETING AGENCIES`
- Hero sub: *"Agencies burn 2–10 hours every week exporting, pasting and re-formatting the same numbers. HELM gives each client a live white-label dashboard — so the month-end report becomes a link you already sent."*

---

## 2. Tech stack

### Backend
| Thing | Version / choice |
|---|---|
| Language | Java **21** |
| Framework | Spring Boot **3.3.5** |
| Modules | `spring-boot-starter-web`, `-data-jpa`, `-validation`, `-actuator`, `-security`, `-mail` |
| DB | **PostgreSQL 16** (`postgres:16-alpine` in Docker) |
| Migrations | **Flyway** (`flyway-core`, `flyway-database-postgresql`) |
| JWT | **jjwt 0.12.6** (`jjwt-api` / `-impl` / `-jackson`) |
| Boilerplate | **Lombok** |
| Formatting | **Spotless 2.43.0** (hygiene only — see §14) |
| Test | JUnit 5, Mockito, `spring-security-test`, **H2** (test scope only) |

### Frontend
| Thing | Version / choice |
|---|---|
| Framework | **Angular 17** (NgModule style, not standalone) |
| UI kit | **Angular Material 17** + **Angular CDK** (drag-drop) |
| Charts | **Chart.js 4.5** |
| Motion | **GSAP 3.15** + **ScrollTrigger**, **Lenis 1.3** (smooth scroll) |
| Reactive | RxJS 7.8 |
| Lang | TypeScript 5.4 (strict) |
| Tests | Karma + Jasmine (scaffolding only — see §16) |

### Infra
Docker + Docker Compose (3 services: `db`, `backend`, `frontend`), nginx (serves SPA + reverse-proxies `/api`).

---

## 3. The journey — original request and every pivot

**Essential context.** This repo was not built from a spec; it evolved through ~15 rounds of feedback. Understanding the sequence explains otherwise-odd artifacts.

1. **Initial request:** "This is a project I created 2 years back… perform a senior architect code review" of an existing Angular + Spring Boot task-management app. Produced `CODE_REVIEW.md` (13 dimensions).
2. **"Fix the problems and work on future scalability."** User chose: full refactor, **PostgreSQL** (from H2), **per-user task ownership with registration**. Delivered DTO layer, global exception handler, Flyway, JWT modernisation (jjwt 0.9.1 → 0.12.x), ownership enforcement, pagination, environments, dead-code removal.
3. **Docker request** + add LinkedIn/GitHub links → `docker-compose.yml`, two Dockerfiles, nginx config.
4. **"Make it modernistic with motions and graphics"** — references: Linear, Vercel, Stripe, Raycast, Arc, TradingView, Bloomberg. Product became **"HELM — mission control for your work"**, a keyboard-first task terminal: dark/light themes, GSAP landing, ⌘K palette, redesigned shell.
5. **"Post-login is bland / expand it / solve a real problem."** Added Focus (urgency engine), Kanban (CDK drag-drop), Analytics (Chart.js), rich tasks (subtasks/tags/activity), full profiles (DOB→age, avatars), and **RBAC** (Manager › Team Lead › Worker, assignee ≠ creator).
6. **Security/quality pass:** JWT storage ADR, CSP + security headers, test package relocation, prod error trimming, SEO metadata.
7. **The big pivot — "this still feels empty / look at Zoho dashboards / also digital marketing."** Web research on Zoho Analytics, the BI landscape, and marketing-dashboard tools → `docs/PRODUCT-DIRECTION.md`. User chose **Agency OS**, **marketing agencies** as first customer, **manual/CSV/API ingestion** (no live connectors).
8. **Phase 1 (Agency OS)** shipped: clients, dashboards, widgets, metric store, templates, white-label share link, seeded demo.
9. **Phase 2** shipped: PDF export (browser print), per-client ingest tokens, scheduled email reports.
10. **"Still looks amateurish / dark mode broken / motions overlapping."** Root-caused to the **CSP × Critters** bug (§15) — the app was rendering essentially unstyled. Also removed the router-level animation causing page overlap, redesigned the 404.
11. **Landing rewrite:** the landing was still selling a *task terminal* while the product had become an agency reporting OS — the real reason it read "generic." Replaced the orbiting-task-card hero (which collided with the headline) with a product-forward hero showing a live client report card, and rebuilt the motion as a system.
12. **Comment style:** user wants block-comment *delimiters on their own lines* with the **prose unwrapped onto one line**. Also applied to markdown. Required dropping `googleJavaFormat` from Spotless (§14).

**Net effect:** the product identity moved **task manager → HELM task terminal → Agency OS for marketing agencies**. Some artifacts still reflect earlier identities (see §16 Known issues).

---

## 4. System design / architecture

### Runtime topology
```
Browser
  │  http://localhost:8081
  ▼
┌─────────────────────────────┐
│ frontend (nginx:alpine)     │  Angular SPA (static) + security headers
│  location /        → SPA    │  CSP, HSTS-ish, nosniff, frame-deny
│  location /api/    → proxy ─┼──────────────┐
└─────────────────────────────┘              │
                                             ▼
                              ┌──────────────────────────────┐
                              │ backend (eclipse-temurin:21) │ Spring Boot :8080
                              │  Controller→Service→Repo→JPA │ (expose only, not published)
                              └───────────────┬──────────────┘
                                              ▼
                              ┌──────────────────────────────┐
                              │ db (postgres:16-alpine)      │ volume: pgdata
                              └──────────────────────────────┘
```

**Key design decision:** the browser only ever talks to **one origin** (the nginx frontend). nginx reverse-proxies `/api/*` to the backend on the internal Docker network. The backend port is `expose`d, not `ports`-published.
**Reasoning:** eliminates CORS entirely in production, allows `connect-src 'self'` in CSP, and keeps the API off the host network.

### Backend layering (strict)
```
Controller   → HTTP only: path/param binding, Principal, status codes. No business logic.
Service      → business rules, authorisation checks, @Transactional boundaries.
Repository   → Spring Data JPA interfaces (derived queries + a few @Query).
Entity       → JPA model. NEVER serialised to the wire.
DTO          → request/response shapes. Entities are mapped to these.
Mapper       → TaskMapper (static). Other mappings are private methods on the service.
```
**Reasoning for DTOs everywhere:** the original code exposed JPA entities directly, which allowed mass assignment (a client could POST an `id`) and coupled DB schema to the API contract. DTOs fixed both.

**Authorisation lives in the service layer, not controllers.** Every service method takes the acting `username` and re-derives what that user may see. Controllers pass `Principal`. Reasoning: a missed annotation on a controller is a silent data leak; a service that *cannot* be called without a username is safe by construction.

### Frontend architecture
- **Angular NgModule** app (single `AppModule`, no lazy loading yet).
- **Shell pattern:** `/app/**` routes render inside `ShellComponent` (sidebar + topbar + `<router-outlet>`), guarded by `authGuard`. Public routes (`/welcome`, `/login`, `/register`, `/share/:token`, 404) sit outside the shell.
- **Services are `providedIn: 'root'` singletons.** No NgRx/Redux (see §11 State management).
- **HTTP interceptor** attaches the JWT and force-logs-out on 401.

---

## 5. Data design / database schema

Flyway-managed. `spring.jpa.hibernate.ddl-auto=validate` — **Flyway owns the schema; Hibernate only validates entities match it.** Reasoning: prevents silent drift between entity and DB.

### Migration history
| File | Purpose |
|---|---|
| `V1__initial_schema.sql` | `users`, `task` |
| `V2__seed_data.sql` | seed user `rishabh` + 3 placeholder tasks |
| `V3__profile_and_rich_tasks.sql` | profile columns, task timestamps, `task_tags`, `task_subtasks` |
| `V4__realistic_seed_data.sql` | deletes placeholders; 18 realistic tasks with **relative dates**, 24 tags, 14 subtasks |
| `V5__normalize_timezone.sql` | seed timezone → `UTC+05:30` |
| `V6__roles_hierarchy_assignment.sql` | `org_role`, `manager_id` self-FK, `assignee_id` on task |
| `V7__agency_os.sql` | `client`, `dashboard`, `widget`, `metric_point` + demo client/dashboard/widgets + 30 days of metrics |
| `V8__ingest_tokens_and_schedules.sql` | `client.ingest_token`, dashboard schedule columns |

> Seed data uses **`CURRENT_DATE`-relative dates** and `generate_series`, so Focus/Analytics always look alive regardless of when the DB is created. Deliberate.

### Tables

**`users`**
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| username | VARCHAR(50) | **UNIQUE**, not null |
| password | VARCHAR(100) | BCrypt hash |
| role | VARCHAR | Spring Security role, default `ROLE_USER` |
| org_role | VARCHAR(20) | `MANAGER` / `TEAM_LEAD` / `WORKER`, default `WORKER` |
| manager_id | BIGINT FK→users(id) | self-referential; null = top of tree |
| full_name, email, dob, avatar_url, title, bio, timezone | | profile fields (all nullable) |
| created_at | TIMESTAMP | |

**`task`**
| Column | Type | Notes |
|---|---|---|
| id | BIGSERIAL PK | |
| title | VARCHAR(100) | |
| description | VARCHAR(1000) | |
| status | VARCHAR(20) | enum `TO_DO` / `IN_PROGRESS` / `DONE` |
| priority | VARCHAR(20) | enum `LOW` / `MEDIUM` / `HIGH` |
| due_date | DATE | |
| user_id | BIGINT FK→users | **creator** (field named `owner` in entity) |
| assignee_id | BIGINT FK→users | **executor** — this is what scoping uses |
| created_at / updated_at | TIMESTAMP | `@CreationTimestamp` / `@UpdateTimestamp` |

**`task_tags`** — `(task_id FK, tag VARCHAR(40))`, `@ElementCollection Set<String>`
**`task_subtasks`** — `(task_id FK, position INT, title VARCHAR(200), done BOOLEAN)`, PK `(task_id, position)`, `@ElementCollection List<Subtask>` with `@OrderColumn`

> **Design decision:** tags and subtasks are `@ElementCollection`s on `Task`, not separate entities with their own endpoints. Reasoning: they have no independent lifecycle, and this keeps the API surface to one `PUT /api/tasks/{id}` instead of nested CRUD. Positions must stay contiguous from 0 for `@OrderColumn`.

**`client`** — `id`, `name`, `industry`, `brand_color`, `logo_url`, `ingest_token` (UNIQUE), `created_at`, `owner_id` FK→users
**`dashboard`** — `id`, `name`, `template`, `share_token` (UNIQUE), `share_enabled` BOOL, `schedule_frequency` (`NONE`/`DAILY`/`WEEKLY`/`MONTHLY`), `schedule_recipient`, `last_sent_at`, `created_at`, `client_id` FK
**`widget`** — `id`, `type` (`KPI`/`LINE`/`BAR`/`DONUT`/`TABLE`), `title`, `metric_key`, `aggregation` (`SUM`/`AVG`/`LAST`), `position` INT, `dashboard_id` FK
**`metric_point`** — `id`, `metric_key` VARCHAR(60), `channel` VARCHAR(40) nullable, `date` DATE, `value` DOUBLE PRECISION, `client_id` FK. Index `(client_id, metric_key, date)`

### The metric model — the most important data decision
`metric_point` is a **connector-agnostic time series**: `(client, metricKey, channel, date, value)`. There are **no** GA4/Ads-specific tables.

**Reasoning:** the #1 complaint about competing tools is that live integrations *break when upstream APIs change*. By keeping ingestion dumb (a key, a date, a number) and the dashboard layer generic, a connector becomes "something that writes metric points" rather than a schema change. Known metric keys are a *frontend convention* (`METRIC_CATALOG` in `models/agency.ts`), not a DB constraint — unknown keys still store and render.

**Aggregation is computed in the frontend, not SQL.** The API returns raw points for a client + date range; the browser sums/averages per widget. Reasoning: volumes are tiny (30 days × ~6 keys ≈ 200 rows), and it keeps the backend a dumb, flexible store. **Revisit if a client ever has >10k points.**

---

## 6. Authentication & authorisation flow

### Login
```
POST /api/auth/login {username, password}
  → AuthenticationManager.authenticate()           (BCrypt check)
  → bad password throws BadCredentialsException → GlobalExceptionHandler → 401
  → JwtUtil.generateToken(username)                (HS256, 1h default)
  → 200 { "jwt": "..." }
Frontend: AuthService stores token in localStorage under key "token".
```

### Every subsequent request
```
TokenInterceptorService clones the request adding: Authorization: Bearer <jwt>
  → nginx proxies to backend
  → AuthRateLimitFilter   (only acts on POST /api/auth/login|register)
  → JwtFilter             (parses token, loads UserDetails, sets SecurityContext)
  → SecurityFilterChain authorisation rules
  → Controller receives Principal
Any 401 response → interceptor calls AuthService.logout() → redirect /login
```

### Filter chain order — ⚠️ past crash
```java
.addFilterBefore(new AuthRateLimitFilter(), UsernamePasswordAuthenticationFilter.class)
.addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
```
**Both custom filters must anchor to a filter Spring Security knows the order of.** A previous version used `addFilterBefore(rateLimiter, JwtFilter.class)` → `IllegalArgumentException: The Filter class JwtFilter does not have a registered order` → **the entire app failed to start.** Custom classes have no registered order. Insertion order is preserved, so the rate limiter still runs first.

### Public (unauthenticated) surfaces — exactly three
| Path | Credential | Why public |
|---|---|---|
| `/api/auth/**` | none | login/register/managers list |
| `/api/public/**` | share token in path | white-label client view — clients have no login |
| `/api/ingest/**` | per-client ingest token in path | scripts push metrics without the agency's JWT |
| `/actuator/health` | none | load-balancer probe |

Everything else: `anyRequest().authenticated()`.

### Authorisation rules (enforced in services)
- **Tasks are scoped by `assignee`, not creator.** "Your board" = tasks assigned to you.
- **Edit/delete a task:** only the **assignee** (`findByIdAndAssigneeUsername`). A manager who created and assigned a task cannot then edit it — execution belongs to the assignee.
- **View a task:** assignee, *or* any ancestor in their management chain.
- **Assign a task:** only to yourself or a **descendant** in your tree (`HierarchyService.isManagerOf`).
- **Team management:** requires `orgRole.canManageTeam()` (MANAGER or TEAM_LEAD) **and** the target must be in your subtree. Cycle guards prevent making someone their own ancestor.
- **Clients/dashboards/metrics:** scoped to `client.owner == currentUser`.

### Rate limiting
`AuthRateLimitFilter`: in-memory, per-IP, **5 requests / 60s** on login+register, returns **429** with `Retry-After: 60`. Single-instance only — **swap for Redis/bucket4j before horizontal scaling.**

### JWT storage decision
Token lives in **`localStorage`**, not an httpOnly cookie. Full reasoning in `docs/adr/0001-jwt-storage.md`. Summary: an audit found **no HTML-injection sinks** (no `innerHTML`, no `bypassSecurityTrust*`, no `eval`), Angular AOT auto-escapes everything, and a strict CSP (`script-src 'self'`) blocks injected scripts. Moving to cookies would reintroduce CSRF for little marginal gain at this data sensitivity. **Switch triggers are documented in the ADR** (user-supplied HTML, third-party scripts, regulated PII, refresh-token rotation).

---

## 7. API routes (complete)

Base: `http://localhost:8081/api` (proxied) or `http://localhost:8080/api` (direct).

### Auth — `/api/auth` (public)
| Method | Path | Body / Params | Returns |
|---|---|---|---|
| POST | `/login` | `{username, password}` | `{jwt}` · 401 on bad creds · 429 if rate-limited |
| POST | `/register` | `{username, password, fullName?, email?, dob?, avatarUrl?, managerUsername?}` | 201 · 409 duplicate |
| GET | `/managers` | — | `[{username, fullName}]` for the "reports to" picker |

### Users — `/api/users`
| Method | Path | Returns |
|---|---|---|
| GET | `/me` | profile incl. derived `age`, `orgRole`, `managerUsername`, `canManageTeam` |
| PUT | `/me` | update `fullName, email, dob, avatarUrl, title, bio, timezone` |

### Tasks — `/api/tasks`
| Method | Path | Notes |
|---|---|---|
| GET | `` | `Page<TaskResponse>`, `?page&size&sort`, assignee-scoped |
| GET | `/member/{username}` | manager viewing a report's tasks (read-only) |
| GET | `/{id}` | assignee or ancestor |
| POST | `` | `TaskRequest` incl. `assigneeUsername?`, `tags[]`, `subtasks[]` → 201 |
| PUT | `/{id}` | assignee only |
| DELETE | `/{id}` | assignee only → 204 |
| GET | `/status/{status}` | assignee-scoped |
| GET | `/search?keyword=` | assignee-scoped, title+description ILIKE |

### Team — `/api/team` (managers/leads only)
| Method | Path | Notes |
|---|---|---|
| GET | `` | full reporting subtree + `activeTasks` per member |
| POST | `/members` | `{username}` — add to team (cycle-guarded) |
| PUT | `/members/{username}` | `{orgRole?, managerUsername?}` — change designation / reporting line |

### Clients — `/api/clients`
| Method | Path | Notes |
|---|---|---|
| GET / POST | `` | list / create (create generates `ingest_token`) |
| GET / PUT / DELETE | `/{id}` | owner-scoped |
| POST | `/{id}/ingest-token/rotate` | new token, invalidates old |

### Dashboards — `/api` (mixed base paths)
| Method | Path | Notes |
|---|---|---|
| GET / POST | `/clients/{clientId}/dashboards` | list summaries / create from template |
| GET / DELETE | `/dashboards/{id}` | full dashboard + widgets |
| POST | `/dashboards/{id}/widgets` | add widget |
| PUT / DELETE | `/dashboards/{id}/widgets/{widgetId}` | update / remove |
| POST | `/dashboards/{id}/share?enabled=true\|false` | toggle white-label link, mints token on first enable |
| PUT | `/dashboards/{id}/schedule` | `{frequency, recipient}` |
| POST | `/dashboards/{id}/send-now` | triggers report immediately, returns status string |

### Metrics — `/api/clients/{clientId}/metrics`
| Method | Notes |
|---|---|
| GET | `?from=YYYY-MM-DD&to=YYYY-MM-DD` (both optional) → all points in range |
| POST | body = **array** of `{metricKey, channel?, date, value}` → `{ingested: n}` |

### Public / ingest (no JWT)
| Method | Path | Credential |
|---|---|---|
| GET | `/api/public/dashboards/{token}` | share token — returns branding + widgets + 30d metrics in one call |
| POST | `/api/ingest/{token}` | per-client ingest token — array of metric points |

### Error contract (`GlobalExceptionHandler`)
| Exception | Status | Body |
|---|---|---|
| `EntityNotFoundException` | **404** | `{timestamp, status, error, message}` |
| `BadCredentialsException`, `UsernameNotFoundException` | **401** | generic "Incorrect username or password." |
| `AccessDeniedException` | **403** | "You do not have access to this resource." |
| `DuplicateUsernameException` | **409** | names the taken username |
| `IllegalArgumentException` | **400** | exception message |
| `MethodArgumentNotValidException` | **400** | + `fieldErrors: {field: message}` |

Production hides internals: `include-message=never`, `include-stacktrace=never`, `include-exception=false`. Override locally with `ERROR_INCLUDE_MESSAGE=always`.

---

## 8. File / folder structure

```
task-management-app/
├── .env                      # gitignored — real JWT_SECRET for local Docker
├── .env.example              # committed template (NOTE: currently untracked — git add it)
├── .gitignore                # ignores .env and .env.*, re-includes !.env.example
├── docker-compose.yml        # db + backend + frontend
├── README.md                 # ⚠️ STALE — still describes the old task-terminal product
├── PROJECT_CONTEXT.md        # this file
├── docs/
│   ├── adr/0001-jwt-storage.md
│   ├── PRODUCT-DIRECTION.md  # market research + the Agency OS strategy
│   └── AGENCY-OS.md          # Phase 1 + Phase 2 scope, demo flow, endpoints
├── backend-springboot/
│   ├── Dockerfile            # multi-stage: maven:3.9-eclipse-temurin-21 → temurin:21-jre
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/rishabhgupta3107/taskmanagement/backend_springboot/
│       │   ├── controller/   # Auth, User, Task, Team, Client, Dashboard, Metric, Ingest, Public
│       │   ├── dto/          # 19 request/response records
│       │   ├── exception/    # DuplicateUsernameException, GlobalExceptionHandler
│       │   ├── mapper/       # TaskMapper (static)
│       │   ├── model/        # Users, Task, Subtask, OrgRole, Client, Dashboard, Widget, MetricPoint
│       │   ├── repository/   # 6 Spring Data interfaces
│       │   ├── security/     # SecurityConfig, JwtUtil, JwtFilter, AuthRateLimitFilter, Auth DTOs
│       │   └── service/      # Task, User, Team, Hierarchy, Client, Dashboard, Metric,
│       │                     #   PublicDashboard, Report, ReportScheduler, CustomUserDetails
│       ├── main/resources/
│       │   ├── application.yml
│       │   └── db/migration/V1..V8
│       └── test/             # mirrors main package structure (see §14)
└── frontend/
    ├── Dockerfile            # node:20-alpine build → nginx:alpine
    ├── nginx.conf            # security headers + /api proxy + SPA fallback
    ├── angular.json          # ⚠️ inlineCritical:false — do not re-enable (see §15)
    └── src/
        ├── index.html        # fonts, SEO/OG/JSON-LD, favicon.svg
        ├── styles.css        # THE design system — tokens, primitives, Material overrides, print
        ├── favicon.svg       # custom helm mark
        ├── assets/           # og-image.svg, background.jpg, user-icon, linkedin, instagram
        ├── environments/     # environment.ts (dev) / environment.prod.ts (apiUrl: '')
        └── app/
            ├── app.module.ts / app-routing.module.ts / app.component.*
            ├── welcome/              # public landing (GSAP motion showpiece)
            ├── login/ register/ logout/ not-found/
            ├── shell/                # authenticated layout (sidebar + topbar)
            ├── focus/                # urgency-scored "what's next"
            ├── task-list/            # Board: Kanban (CDK) + list toggle
            ├── task-detail/          # tags, subtasks, activity
            ├── task-create-dialog/
            ├── analytics/            # Chart.js KPIs + charts
            ├── clients/              # clients.component + client-detail.component
            ├── dashboards/           # dashboard-view.component (builder + share + schedule)
            ├── public/               # public-dashboard.component (white-label, no auth)
            ├── team/                 # RBAC team management
            ├── profile/
            ├── command-palette/      # ⌘K
            ├── confirmation-dialogue/
            ├── shared/               # avatar, theme-toggle, widget-card, avatar.util
            ├── services/             # auth(1), task, user, team, client, metric, confirm,
            │                         #   theme, token-interceptor, title-strategy,
            │                         #   urgency.ts, metric-util.ts
            ├── models/               # agency.ts, user-profile.ts
            ├── task.ts               # Task/Subtask/Page types
            └── task-constants.ts
```
<sup>(1) `auth.service.ts` lives at `app/` root, not `app/services/` — a historical inconsistency, see §16.</sup>

---

## 9. Frontend components reference

### Layout / shared
| Component | Role |
|---|---|
| `AppComponent` | `<router-outlet>` + global `<app-command-palette>`. **No router animation** (removed — caused overlap). |
| `ShellComponent` | Authenticated layout. Sidebar (Clients/Focus/Board/Analytics + conditional Team), topbar (⌘K hint, theme toggle, profile button, logout), New-task button at sidebar bottom. Loads profile via `UserService.getMe()`. |
| `CommandPaletteComponent` | Global ⌘K/Ctrl+K. `@HostListener('document:keydown')`. Arrow nav + Enter. Commands filtered by `when()` predicates. |
| `ThemeToggleComponent` | Animated track/thumb; calls `ThemeService.toggle()`. |
| `AvatarComponent` | Image or deterministic initials+gradient (`avatar.util.ts` hashes the username to a hue). |
| `WidgetCardComponent` | **Reusable renderer** for KPI / LINE / BAR / DONUT / TABLE from metric points. Used by both the agency dashboard and the public view. Owns its Chart.js lifecycle. |
| `ConfirmationDialogueComponent` | Generic confirm; always used via `ConfirmService`. |
| `NotFoundComponent` | 404 on design system (grid + glow + brand + actions). Inline template/styles. |

### Pages
| Component | Route | Notes |
|---|---|---|
| `WelcomeComponent` | `/welcome` | Landing. GSAP timeline, Lenis, masked headline reveals, KPI count-up, SVG sparkline draw, 3D pointer tilt, parallax, scroll reveals, reduced-motion path. |
| `LoginComponent` / `RegisterComponent` | `/login`, `/register` | Reactive forms. Register includes DOB + "reports to" picker. |
| `FocusComponent` | `/app/focus` | Urgency buckets (Overdue / Due today / At risk / Upcoming) + "do this next" hero with a conic-gradient urgency gauge. |
| `TaskListComponent` | `/app/board` | Kanban (CDK drag-drop, status persists on drop) + list view toggle; client-side filter/sort. |
| `TaskDetailComponent` | `/app/tasks/:id` | Form + tags + subtasks with progress bar + activity timeline. |
| `AnalyticsComponent` | `/app/analytics` | KPI cards + throughput line + status donut + priority bar. Re-renders charts on theme change via `effect()`. |
| `ClientsComponent` | `/app/clients` | Client grid + inline add (name, industry, brand colour). |
| `ClientDetailComponent` | `/app/clients/:id` | Tabs: Dashboards (create from template) / Data (manual entry, CSV import, ingest token + rotate, push-API snippet). |
| `DashboardViewComponent` | `/app/dashboards/:id` | Widget grid, date range (7/30/90), add/remove widget, share toggle + copy link, schedule panel, PDF export. |
| `PublicDashboardComponent` | `/share/:token` | **Outside the shell and the guard.** Read-only, client-branded, single unauthenticated fetch. |
| `TeamComponent` | `/app/team` | Members, designation select, reporting-line reassign, expandable per-member task list. |
| `ProfileComponent` | `/app/profile` | Avatar, derived age, role, manager, inline edit, timezone offset dropdown. |

---

## 10. State management

**There is no state-management library.** No NgRx, no Akita, no signals store.

**Approach:**
- **Server state** is fetched per-component in `ngOnInit` and held in component fields. Components re-fetch after mutations (`load()` / `loadTasks()`).
- **Shared singletons:** `ThemeService` (Angular **signal** `theme`), `UserService` (caches the current profile in `cached` so the shell avatar can read it synchronously), `AuthService` (token in `localStorage`).
- **Signals** are used in `ThemeService`, `ShellComponent` (`profile`, `navOpen`), and `CommandPaletteComponent` (`open`, `query`, `activeIndex`). Everything else uses plain fields + Angular's default change detection (zone.js).

**Reasoning:** the app is read-heavy with simple, screen-local state and no cross-screen cache coherence requirements. A store would be ceremony. **Revisit** if/when: optimistic updates spread, the same entity is edited from multiple screens simultaneously, or offline support is wanted.

**Known consequence:** after mutations the app refetches rather than patching local state — slightly chatty, deliberately simple.

---

## 11. Styling approach

### Design tokens (`src/styles.css`)
Everything is driven by **CSS custom properties** on `:root`, with two themes selected by a `data-theme` attribute on `<html>`:
```css
:root { /* font, radii, easings, durations, status + priority colours */ }
:root[data-theme='dark']  { --bg:#08090c; --text:#e7e9ee; --accent:#6e8bff; ... }
:root[data-theme='light'] { --bg:#ffffff; --text:#0d0f14; --accent:#4f6bff; ... }
```
`ThemeService` sets the attribute and persists to `localStorage` key **`helm-theme`** (default `dark`). `index.html` ships `data-theme="dark"` to avoid a flash.

### Angular Material theming — important
The app imports the **light** prebuilt theme (`indigo-pink.css`) for component *structure*, then **re-points Material's own CSS custom properties at our tokens** in one consolidated `:root` block (dialog, menu, select, option, form-field, card, table, paginator, icon, datepicker).
**Reasoning:** the original approach patched Material case-by-case with `!important`, so Material-heavy screens didn't follow the theme toggle. Driving Material's tokens means every surface follows `data-theme` automatically.
**If you add a new Material component, add its tokens to that block** and check both themes.

### Primitives
Global classes: `.card`, `.btn` / `.btn-primary` / `.btn-ghost` / `.btn-lg`, `.chip` (+ `.s-*` status, `.p-*` priority), `.kbd`, `.mono`, `.eyebrow`. Component CSS is Angular-scoped and composes these.

### Print / PDF
A `@media print` block in `styles.css` **redefines `:root` to the light palette**, hides app chrome (`.sidebar`, `.topbar`, `app-command-palette`, anything `.no-print`), and flattens the grid. PDF export = `window.print()`.
**Reasoning:** html2canvas/jsPDF was rejected because the CSS uses `color-mix()`, which html2canvas cannot parse. Browser print uses the real renderer, needs no dependency, and handles canvas charts.
**Known limitation:** Chart.js canvases keep the axis/grid colours they were rendered with, so chart text can look faint on a white print page. Re-rendering charts on `beforeprint` is the fix (not done).

### Motion system
All landing timings come from one `MOTION` constant in `welcome.component.ts` (`ease`, `easeExpo`, `fast`, `base`, `slow`, `stagger`). Techniques: masked per-line headline reveals, staggered entrance timeline, KPI count-up tweens, SVG `stroke-dashoffset` sparkline draw, pointer-tracked 3D tilt, scroll parallax, drifting aurora blobs, `ScrollTrigger` section reveals. `prefers-reduced-motion` takes a separate branch that just reveals everything statically and skips Lenis entirely.

---

## 12. Images / assets

| Asset | Location | Purpose |
|---|---|---|
| `favicon.svg` | `frontend/src/` | Custom helm mark (ring + spokes + caret, brand gradient). Referenced as `image/svg+xml` with `.ico` fallback. |
| `favicon.ico` | `frontend/src/` | Legacy fallback (original). |
| `og-image.svg` | `frontend/src/assets/` | 1200×630 branded social card. **Replace with PNG** — many scrapers don't render SVG. |
| `background.jpg` | `frontend/src/assets/` | Legacy auth background — **no longer referenced**, safe to delete. |
| `user-icon.png`, `linkedin.png`, `instagram.png` | `frontend/src/assets/` | Legacy from the original login page — **no longer referenced**. |

There are **no raster product screenshots**; the landing "product shot" is a live DOM/SVG component, not an image. Avatars are generated (CSS gradient + initials), not stored files.

`angular.json` assets array: `src/favicon.ico`, `src/favicon.svg`, `src/assets`.

---

## 13. Environment variables

### Backend (`application.yml`)
| Variable | Default | Notes |
|---|---|---|
| `JWT_SECRET` | **none — required** | App refuses to start without it. ≥32 chars for HS256. Deliberately no committed fallback. |
| `JWT_EXPIRATION_MS` | `3600000` | 1 hour |
| `DB_URL` | `jdbc:postgresql://localhost:5432/taskmanagement` | |
| `DB_USERNAME` / `DB_PASSWORD` | `taskuser` / `taskpass` | |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:4200` | comma-separated; Docker sets `http://localhost:8081` |
| `JPA_SHOW_SQL` | `false` | |
| `ERROR_INCLUDE_MESSAGE` | `never` | set `always` to debug locally |
| `ERROR_INCLUDE_BINDING_ERRORS` | `never` | |
| `APP_PUBLIC_BASE_URL` | `http://localhost:8081` | origin used in scheduled-report share links |
| `app.mail.from` | `reports@helm.local` | |
| `SPRING_MAIL_HOST/PORT/USERNAME/PASSWORD` | unset | **Optional.** No `spring.mail.host` ⇒ no `JavaMailSender` bean ⇒ `ReportService` logs instead of sending. App boots fine without SMTP. |

### Compose / shell
`JWT_SECRET` is required by `docker-compose.yml` via `${JWT_SECRET:?...}`. Compose interpolates the **whole file** before doing anything, so an unset `JWT_SECRET` makes even `docker compose build frontend` fail. It's supplied by the gitignored **`.env`** in the repo root (Compose auto-loads it).

### Frontend
Not env vars — compile-time files:
- `environment.ts` (dev): `apiUrl: 'http://localhost:8080'`
- `environment.prod.ts`: `apiUrl: ''` → same-origin `/api/...` behind nginx. Swapped by `fileReplacements` in `angular.json`.

---

## 14. Coding standards & conventions

### Comment style (user preference — enforced manually, no tool)
Block comments keep **delimiters on their own lines**; the prose is **one unwrapped line**, however long:
```java
/**
 * Builds and sends dashboard report emails. Email delivery is optional: it only occurs when a JavaMailSender is configured (spring.mail.*). Otherwise the report is logged, so the app runs fine without SMTP.
 */
```
Short comments stay one-liners: `/** NONE, DAILY, WEEKLY, MONTHLY. */`. **Markdown follows the same rule** — no hard-wrapped prose; one line per paragraph/bullet.

### Spotless — deliberately reduced
`googleJavaFormat` was **removed**. It hard-wraps at 100 columns with **no configurable width**, so it re-wrapped every comment on each build, fighting the style above. Spotless now runs hygiene only:
```xml
<removeUnusedImports/>
<trimTrailingWhitespace/>
<endWithNewline/>
```
Goals `check` + `apply` remain bound. An `importOrder` rule was considered and **rejected** — the existing imports already follow a consistent order, so imposing a different one would churn every file for no benefit. Repo was verified clean against all three rules.

### Java conventions
- **Constructor injection only**, via Lombok `@RequiredArgsConstructor` on `final` fields. No field `@Autowired`.
- `@Transactional(readOnly = true)` on reads, `@Transactional` on writes, **always at the service layer**.
- Entities use `@Data`; self-referential/bidirectional fields get `@ToString.Exclude` + `@EqualsAndHashCode.Exclude` (see `Users.manager`) to prevent recursion.
- Services take `String username` and enforce authorisation themselves.
- Exceptions are thrown, never caught-and-logged in services; `GlobalExceptionHandler` owns HTTP mapping.

### TypeScript / Angular conventions
- `strict: true`, `strictTemplates: true`.
- Union string literal types over enums (`TaskStatus`, `TaskPriority`, `OrgRole`, `WidgetType`).
- Services `providedIn: 'root'`.
- Reactive forms everywhere (one historical template-driven form was converted).
- `subscribe({next, error})` object form, not the deprecated positional callbacks.
- **Prohibited:** `innerHTML`, `bypassSecurityTrust*`, `eval`. The JWT-in-localStorage decision depends on this; see the ADR.
- Buttons inside a `<form>` that aren't submits **must** have `type="button"`.

### Testing
Backend tests mirror the main package structure under `com.rishabhgupta3107.taskmanagement.backend_springboot.*` (moved from top-level `controller`/`service`/`security` packages for reliable component scan). `@SpringBootTest` uses `@ActiveProfiles("test")` with H2 + `ddl-auto: create-drop` + Flyway disabled.

---

## 15. ⚠️ The Critters / CSP incident — do not regress this

**Symptom:** the entire app rendered unstyled — dark-on-dark text, browser-default blue underlined links, no cards, hero graphics overlapping the headline, dark/light toggle apparently dead.

**Root cause:** Angular's production build runs **Critters** (critical-CSS inlining). It inlines a small "critical" subset and **defers the real stylesheet**:
```html
<link rel="stylesheet" href="styles-XXXX.css" media="print" onload="this.media='all'">
```
The strict CSP (`script-src 'self'`, no `unsafe-inline`) **blocks that inline `onload` handler**, so `media` never flips from `print` to `all` and the main stylesheet **never applies on screen**. The `:root[data-theme]` blocks lived in the deferred sheet, so every colour token was undefined. (Diagnostic tell: `--font-sans` resolved — it was in the inlined chunk — while `--bg`/`--text`/`--accent` were empty strings, and `<html>` carried `data-critters-container`.)

**Fix (in `angular.json`, production config):**
```json
"optimization": { "scripts": true, "styles": { "minify": true, "inlineCritical": false }, "fonts": false }
```
Verified: built `index.html` now emits a plain `<link rel="stylesheet" href="styles-XXXX.css">`.

**Do not re-enable `inlineCritical`** while the CSP forbids inline scripts. `"fonts": false` is also deliberate — font inlining fetches Google Fonts at build time and breaks builds behind a proxy/firewall.

**Lesson for the next agent:** a passing `ng build` told us nothing. The bug was only findable by loading the page and inspecting computed styles.

---

## 16. Known issues & bugs

### Open
| # | Issue | Severity | Notes |
|---|---|---|---|
| 1 | **README is stale** | Medium | Still describes HELM as a "keyboard-first task terminal" with "an orbiting ring of task cards" — that ring was deleted and the product is now Agency OS. Rewrite to match. |
| 2 | **Landing redesign never visually verified** | Medium | The product-forward hero + motion system compile but have not been seen rendered. Screenshot both themes and check. |
| 3 | **In-app screens keep the older generic framing** | Medium | Focus/Board/Analytics copy still speaks "tasks/operators", not agency/client language. Deliberately not rewritten blind. |
| 4 | **`.env.example` is untracked** | Low | Not ignored (negation works) but never `git add`ed. New clones get a cryptic `JWT_SECRET missing` failure. |
| 5 | **Frontend `*.spec.ts` are scaffolding** | Low | `auth.service.spec` and `task.service.spec` were updated and typecheck; component specs would need TestBed module imports to actually pass. Excluded from prod build. |
| 6 | **Chart colours in printed PDF** | Low | Canvas keeps dark-theme axis colours on a white print page. Fix: re-render charts on `beforeprint`. |
| 7 | **`/api/auth/managers` is fully public** | Low–Med | Lists every username+full name unauthenticated to populate the registration picker. Fine for demo; gate or tokenize before public launch. |
| 8 | **`auth.service.ts` sits at `app/` root** | Cosmetic | Every other service is in `app/services/`. |
| 9 | **Unused legacy assets** | Cosmetic | `background.jpg`, `user-icon.png`, `linkedin.png`, `instagram.png` no longer referenced. |
| 10 | **N+1 on task lists** | Low | `tags`/`subtasks` are LAZY `@ElementCollection`s loaded per row during mapping. Fine at current scale; use a fetch-join if lists grow. |
| 11 | **Rate limiter is in-memory** | Med (at scale) | Per-instance only. Breaks under horizontal scaling. |
| 12 | **Backend never compiled by the agent** | Process | All Java from the Agency OS work onward was written and statically reviewed but compiled only by Docker. Treat `docker compose build backend` as the gate. |

### Resolved (kept so they aren't reintroduced)
| Bug | Fix |
|---|---|
| Critters/CSP killed all styling | `inlineCritical: false` (§15) |
| `JwtFilter does not have a registered order` → app wouldn't start | Anchor both custom filters to `UsernamePasswordAuthenticationFilter` |
| Pages overlapping during navigation | Removed the router-level `routeFade` trigger; per-page entrance animations only |
| Orbit cards crossing the headline | Replaced orbit ring with a two-column hero grid |
| Create-task Submit disabled when form was *valid* | `[disabled]="taskForm.invalid"` (was inverted) |
| Task detail unsaveable | Form required a `priority` field that didn't exist in model/backend; added end-to-end |
| Login showed generic error on bad password | Backend threw raw `Exception` → 500; now 401 via handler |
| Actuator fully exposed (`include: *`) | Restricted to `health,info`; only `health` public |
| Dark/light not applying to Material surfaces | Material tokens re-pointed at CSS variables |
| Status counts wrong on board | Counted only the current page; now counts all loaded tasks |
| Docker: `JWT_SECRET is missing a value` on *any* compose command | Added gitignored `.env` (Compose interpolates the whole file up front) |

---

## 17. Features completed

**Core / platform**
- JWT auth (HS256, jjwt 0.12), BCrypt, stateless sessions, self-service registration
- Global exception handler with correct status codes and sanitized messages
- Flyway-managed Postgres schema (V1–V8), `ddl-auto=validate`
- DTO layer; entities never serialised
- Security headers (CSP, nosniff, frame-deny, referrer-policy, permissions-policy) + HSTS at the API
- Per-IP auth rate limiting (429)
- Dockerised 3-service stack; migrations auto-apply

**Tasks / teams**
- Task CRUD, server-side pagination, search, status filter
- Tags, subtasks (with progress), created/updated activity timeline
- Focus view with an urgency engine (priority × deadline → 0–100 score, bucketed)
- Kanban with CDK drag-drop (status persists on drop) + list view
- Analytics: throughput, status mix, priority breakdown, completion rate, overdue
- RBAC: Manager › Team Lead › Worker, self-referential hierarchy, assignee ≠ creator, team management UI, cycle guards
- Full profiles: name, email, DOB→derived age, title, bio, timezone picker, generated avatars

**Agency OS — Phase 1**
- Clients (name, industry, brand colour), owner-scoped
- Dashboards per client from 5 templates (Paid Ads, SEO, Social, Email, Blank)
- Widgets: KPI (with vs-prior-period delta), line, bar, donut-by-channel, table
- Connector-agnostic metric store; ingestion via manual entry, CSV import, JWT API
- Date ranges (7/30/90) recompute every widget
- White-label public share link (`/share/{token}`), no login for the client
- Seeded demo client with 30 days of data and a live share token

**Agency OS — Phase 2**
- PDF report export via print stylesheet (agency view + public view)
- Per-client ingest tokens + rotate; `POST /api/ingest/{token}` without agency JWT
- Scheduled email reports (daily/weekly/monthly + recipient), `@Scheduled` job, "Send now", SMTP-optional

**Experience**
- Dark + light themes with animated toggle, persisted
- ⌘K command palette
- GSAP/Lenis landing with motion system + reduced-motion path
- 404 page on the design system; custom SVG favicon; OG/Twitter/canonical/JSON-LD metadata

---

## 18. Features remaining / TODO

### Immediate (next session)
1. `git add .env.example` and commit.
2. **Rewrite README** to match the Agency OS product (currently stale).
3. **Visually verify the landing** in both themes; fix what doesn't land.
4. Apply the agency narrative to in-app screens (Focus/Board/Analytics copy).
5. Re-render charts on `beforeprint` so PDFs read well.

### Phase 3 (planned, not started)
| Item | Note |
|---|---|
| **Live Google Analytics connector** | Needs a real OAuth app + credentials. Deliberately deferred: cannot be built or verified in the agent sandbox, and live connectors are the #1 fragility complaint in this market. Design is ready — a connector just writes `metric_point` rows. |
| **Team-shared client access** | Clients are currently scoped to the creating agency user only; a whole agency team should be able to work a client. |
| **Server-rendered PDF** | Today's PDF is browser print. |
| **AI "explain this dashboard"** | Needs an LLM the Angular app doesn't have. |
| **ROI / attribution helpers** | The #1 challenge for ~33% of marketers; the obvious next differentiator. |
| **Per-client API tokens → scoped keys** | Rotate exists; consider scopes/expiry. |
| **Redis-backed rate limiting** | Before horizontal scale. |
| **Lazy-loaded route modules** | Bundle is ~1.37 MB raw / ~236 kB gzipped. |
| **Refresh tokens** | Currently a single 1-hour access token. |

---

## 19. Key decisions log (with reasoning)

| # | Decision | Reasoning | Revisit when |
|---|---|---|---|
| 1 | **PostgreSQL + Flyway**, `ddl-auto=validate` | H2-in-memory lost data and let entity/schema drift silently. Flyway makes schema changes reviewable and ordered. | — |
| 2 | **DTOs for everything** | Entities on the wire allowed mass assignment (client could set `id`) and coupled schema to API. | — |
| 3 | **Authorisation in services, not controllers** | A forgotten controller annotation is a silent leak; a service that requires a username is safe by construction. | — |
| 4 | **Tasks scoped by `assignee`, not creator** | "My board" must mean "work I must do." A manager assigning work shouldn't keep it on their own board. | — |
| 5 | **Only the assignee can edit/delete** | User explicitly chose view + create/assign for managers. Execution belongs to the doer. | If leads need to reprioritise reports' work. |
| 6 | **`@ElementCollection` for tags/subtasks** | No independent lifecycle; avoids nested CRUD endpoints. | If subtasks need their own assignees/dates. |
| 7 | **Connector-agnostic metric store** | Live integrations break when APIs change — the market's #1 complaint. Dumb ingestion makes connectors additive, not structural. | — |
| 8 | **Aggregation in the frontend** | ~200 rows per client/range; keeps the backend a flexible dumb store. | >10k points per client. |
| 9 | **JWT in `localStorage` + strict CSP** | No HTML-injection sinks exist; CSP blocks injected scripts; cookies would reintroduce CSRF for little gain. Full ADR in `docs/adr/0001-jwt-storage.md`. | User HTML, 3rd-party scripts, regulated PII, refresh rotation. |
| 10 | **Share + ingest tokens as capability URLs** | Clients have no accounts; scripts shouldn't hold the agency JWT. Unguessable UUID-derived tokens, rotatable. | Add expiry/scopes for real launch. |
| 11 | **No state-management library** | Screen-local, read-heavy state. A store would be ceremony. | Optimistic updates / cross-screen cache coherence. |
| 12 | **CSS custom properties + Material token re-pointing** | Two competing theme systems (Material's fixed light palette vs. our tokens) was the actual cause of "dark mode doesn't work." | — |
| 13 | **Browser print for PDF, not html2canvas** | The CSS uses `color-mix()`, which html2canvas can't parse; print uses the real renderer, zero deps. | If pixel-perfect server-side PDFs are needed. |
| 14 | **No router-level transition animation** | Angular keeps the leaving component in the DOM, causing visible page overlap; fixing it needs absolute positioning, which would wreck ScrollTrigger measurements on the long landing page. | — |
| 15 | **`inlineCritical: false`** | Critters' deferral relies on an inline `onload` the CSP blocks, which disabled the entire stylesheet. Render-blocking CSS is correct and safe. | Only if CSP gains a nonce strategy. |
| 16 | **Dropped `googleJavaFormat` from Spotless** | Non-configurable 100-col wrap fought the chosen comment style on every build. | — |
| 17 | **Email is optional** (`ObjectProvider<JavaMailSender>`) | App must boot without SMTP; otherwise local/demo runs fail. Logs the report instead. | — |
| 18 | **Not competing with general BI** | Low end saturated by free tools; high end needs a data org. | — |

---

## 20. Assumptions

1. **Single-tenant-per-agency-user.** A `Client` belongs to one agency user. Team-wide client access isn't implemented.
2. **Metric keys are a convention, not a contract.** `METRIC_CATALOG` is frontend-only; unknown keys still store and render with number formatting.
3. **Small data volumes.** Frontend aggregation, `size=200` task fetches, and client-side filtering all assume modest per-client data.
4. **Single backend instance.** In-memory rate limiting and the `@Scheduled` report job both assume one node (a second node would double-send reports).
5. **Modern browsers only.** `color-mix()`, CSS custom properties, `backdrop-filter`, signals.
6. **Demo seed is acceptable in all environments.** V2/V4/V7 seed data (including a known password) runs in every deployment. **Strip or gate seeds before production.**
7. **The agency user is the one who signs up first** and becomes `MANAGER` (only `rishabh` is seeded as such; new registrants default to `WORKER`).
8. **`prefers-reduced-motion` is the only accessibility-motion signal honoured**; no in-app motion preference.

---

## 21. Git

- **Current branch:** `main` (tracks `origin/main`)
- **Other local branch:** `security/fixes`
- **Remotes:** `origin` → `origin/main`, `origin/HEAD → origin/main`
- **Recent history:** `updated gitignore` · `Added .env example` · `Expanded the functionality` · merge from `security/fixes` (`Security Update`) · merge from `feature/site-launch-readiness` · `New JWT model` · `Expanding it to team and role specific usage`
- **Working tree:** `.gitignore` modified; `.env.example` present but **untracked**
- **Observed workflow:** feature branches (`feature/site-launch-readiness`, `security/fixes`) merged into `main` via PR.

**`.gitignore` essentials:**
```
.env
.env.*
!.env.example      # negation re-includes the template
target/ build/ dist/ .idea .vscode/ .DS_Store
```
`.env` → ignored & untracked (correct, holds the real secret). `.env.example` → not ignored (correct, it's a template) but needs committing.

---

## 22. Deployment

### Local / demo (the only configured path)
```sh
# .env in repo root supplies JWT_SECRET (Compose auto-loads it)
docker compose up -d --build
# → http://localhost:8081   login rishabh / password
```

**Services:** `db` (postgres:16-alpine, healthcheck `pg_isready`, volume `pgdata`) · `backend` (depends on db healthy, `expose: 8080`) · `frontend` (nginx, `ports: 8081:80`).

### Updating after code changes
```sh
docker compose build backend  && docker compose up -d backend
docker compose build frontend && docker compose up -d frontend
# stale layers:
docker compose build --no-cache <service>
```
Then **hard-refresh** the browser. **Migrations apply automatically** on backend start — no volume reset needed for schema changes. `docker compose down -v` wipes the DB (destructive, re-seeds).

### Not yet done for real production
TLS/HTTPS, a non-demo seed strategy, secret management (JWT_SECRET via platform secrets, rotated), multi-instance concerns (Redis rate limit, scheduler leader election), log aggregation, backups, CI/CD. No cloud target chosen.

---

## 23. Future roadmap

**Near term:** README rewrite · visual verification + design pass on in-app screens · agency-framing copy throughout · `.env.example` committed · print-chart fix.

**Phase 3:** Google Analytics connector (OAuth) · team-shared client access · server-rendered PDF · ROI/attribution helpers · AI dashboard summaries.

**Scale / hardening:** Redis rate limiting · scheduler leader election · lazy-loaded routes · refresh tokens · per-token scopes and expiry · seed-data gating · CI pipeline running `./mvnw test` + `ng build` + `ng test`.

**Product (from the research):** the defensible moat is **work beside results** — tasks, owners and deadlines living next to the metrics they move. No competitor does both. Lean into it.

---

## 24. Verification status — what is actually proven

| Area | Status |
|---|---|
| Frontend production build (`ng build --configuration production`) | ✅ Passes |
| Frontend spec typecheck (`tsc -p tsconfig.spec.json`) | ✅ Passes |
| `npm ci` / lockfile in sync | ✅ Verified |
| `pom.xml` well-formed; Spotless config resolves | ✅ Verified |
| Spotless hygiene rules (whitespace/newline/unused imports) across 68 Java files | ✅ Clean (equivalence script; Spotless itself could not run — no Maven Central) |
| Backend compilation | ❌ **Never run by the agent.** Docker build is the gate. |
| Backend tests (`./mvnw test`) | ❌ Never run |
| App rendering (styles/theme) | ✅ Verified live after the Critters fix (`data-theme` flips, tokens resolve, body white in light mode) |
| Landing redesign + motion system | ❌ Compiles; **never seen rendered** |
| Scheduled email sending | ❌ Never exercised (no SMTP configured) |
| Live connectors | N/A — not built |

**Standing instruction:** when reporting status, distinguish *compiles* from *works*. The most damaging error in this project's history was conflating the two.
