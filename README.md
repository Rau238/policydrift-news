# NewsFree365

An enterprise-grade, full-stack intelligence and real-time news platform engineered as a monorepo with **Next.js 14 (App Router)**, **Express.js (Node.js ESM)**, **MySQL 8 / MariaDB**, **React Native**, and an autonomous **Python Sports Scraper**.

Designed for high availability, sub-second latency, zero-downtime production deployments, rich interactive readers, real-time sports telemetry, macro-economic calendars, and automated multi-source RSS news synthesis.

---

## Architecture

```mermaid
flowchart TB
    subgraph Edge["Edge & Clients"]
        User["Web & Mobile Users"]
        Crawlers["Search & IndexNow Crawlers"]
        Push["Web Push Subscribers"]
    end

    subgraph Proxy["Reverse Proxy"]
        Caddy["Caddy (Caddyfile)"]
    end

    subgraph Apps["Monorepo Applications"]
        Web["@newsfree365/web<br/>Next.js 14 Public Portal (Port 3050)"]
        Admin["@newsfree365/admin<br/>Next.js 14 Admin Console (Port 3055)"]
        Mobile["@newsfree365/mobile<br/>React Native 0.76 Android App"]
        API["@newsfree365/api<br/>Express.js REST API (Port 4050)"]
    end

    subgraph Workers["Background Workers & Services"]
        Worker["newsfree365-worker<br/>RSS Ingestion & Cron"]
        SyncWorkers["Data Sync Workers<br/>country-data-sync, relationship-sync,<br/>security-sync, leader-scraper, completeness"]
        Scraper["services/scraper<br/>Python Sports Hub (Cricbuzz / Football)"]
    end

    subgraph Data["Data & Storage"]
        MySQL[("MySQL 8 / MariaDB<br/>Port 3306")]
        Storage["storage/<br/>Static Media & Generated Cards"]
    end

    User --> Caddy
    Crawlers --> Caddy
    Caddy --> Web
    Caddy --> Admin
    Caddy --> API
    Mobile --> API
    Web --> API
    Admin --> API
    API --> MySQL
    API --> Storage
    Worker --> MySQL
    SyncWorkers --> MySQL
    Scraper --> API
    API --> Push
```

---

## Monorepo Structure

```text
policydrift-news/
├── apps/
│   ├── web/                # @newsfree365/web — Public Next.js 14 portal (port 3050)
│   ├── admin/              # @newsfree365/admin — Admin & editorial Next.js 14 console (port 3055)
│   ├── api/                # @newsfree365/api — Express.js ESM REST API, ingestion & workers (port 4050)
│   └── mobile/             # @newsfree365/mobile — React Native 0.76 mobile application
├── packages/
│   ├── shared/             # @newsfree365/shared — Shared types, schemas, and utilities
│   └── ui/                 # @newsfree365/ui — Shared UI components & Tailwind preset
├── services/
│   └── scraper/            # Python sports scraper (cricbuzz_scraper)
├── scripts/                # Dev/start wrappers, build-guard.mjs, mysql-daemon.mjs, maintenance scripts
├── storage/                # Local static storage and generated assets
├── docs/                   # Project documentation
├── ecosystem.config.cjs    # PM2 process definitions (API, Web, Admin, MySQL, Caddy, Workers)
├── Caddyfile               # Caddy reverse proxy configuration
├── turbo.json              # Turborepo task configuration
├── package.json            # Root workspace scripts
└── AGENTS.md               # Engineering, build-guard, and deployment safety rules
```

---

## Key Capabilities

### 1. Real-Time Multi-Source News Engine
- **Automated RSS Monitoring**: Continuous background ingestion across configured global news feeds (`newsfree365-worker`).
- **Deduplication & Extraction**: Canonical URL & title normalization with `@mozilla/readability` and `jsdom` content extraction.
- **Dynamic Ranking**: Multi-factor scoring factoring in freshness decay, velocity, engagement, source authority, and editorial weight.
- **Rich Article Views**: Interactive reader with distraction-free reading mode, social media graphic studio (`fabric`), and sharing.

### 2. Unified Sports Intelligence Hub
- **Live Cricket & Football Telemetry**: Autonomous Python scraper (`services/scraper`) feeding live scores, fixtures, and match commentary to `@newsfree365/api`.

### 3. Economic, Market & Geopolitical Intelligence
- **Macro Economic & Market Calendars**: Tracking central bank decisions, inflation/GDP releases, and exchange holidays.
- **Automated Data Sync Workers**: Scheduled PM2 workers for country data (`country-data-sync`), relationships (`relationship-sync`), security (`security-sync`), leader profiles (`leader-scraper`), and completeness recomputation (`recompute-completeness`).

### 4. Multi-Channel Distribution
- **Web Push**: Self-hosted VAPID web push broadcasting via `web-push`.
- **Email & Newsletters**: SMTP-powered briefings via `nodemailer`.
- **Mobile App**: React Native (`0.76.6`) Android client in `apps/mobile`.

---

## Getting Started

### Prerequisites
- **Node.js** (v20+ recommended) & **npm** (workspaces enabled)
- **MySQL 8 / MariaDB** (running on port `3306`, or managed via `scripts/mysql-daemon.mjs`)
- **Python 3.10+** (optional, for `services/scraper`)
- **PM2** (for production process management)

### Installation

```bash
npm install
```

### Environment Configuration
Configure `.env.development` for local development and `.env.production` for production. Key ports used across the workspace:

| Service | Package / Process | Default Port |
| :--- | :--- | :--- |
| Public Web Portal | `@newsfree365/web` | `3050` |
| Admin Console | `@newsfree365/admin` | `3055` |
| REST API | `@newsfree365/api` | `4050` |
| MySQL / MariaDB | `newsfree365-mysql` | `3306` |

### Development

Run all three core Node.js apps (`api`, `web`, `admin`) concurrently:

```bash
npm run dev
```

Or run them individually:

```bash
npm run dev:api      # Express API with --watch-path=src
npm run dev:web      # Next.js public portal (uses .next-dev)
npm run dev:admin    # Next.js admin console (uses .next-dev)
```

---

## Common Scripts

### Validation & Typechecking
```bash
npm run check        # Verify API setup and environment (.env.development)
npm run typecheck    # Typecheck shared, ui, web, and admin packages
npm run test         # Run checks/tests across shared, api, and mobile
```

### Ingestion & Feeds
```bash
npm run feeds:check  # Validate configured RSS feeds (development)
npm run ingest       # Run a one-off RSS ingestion pass (development)
npm run trends       # Run a one-off trends sync (development)
```

### Database Maintenance (Production)
```bash
npm run db:indexes   # Apply performance indexes
npm run db:prune     # Prune old database records
```

---

## Production & Deployment

> **Important:** Production builds are protected by `scripts/build-guard.mjs` and the rules in [AGENTS.md](file:///f:/RRC/policydrift/policydrift-news/AGENTS.md). Never run production builds or delete `.next` directories without explicit authorization.

### Authorized Production Build
```bash
npx cross-env CONFIRM_BUILD=yes npm run build:prod
```

### PM2 Process Management
All production services—including `newsfree365-mysql`, `newsfree365-api`, `newsfree365-web`, `newsfree365-admin`, `newsfree365-worker`, `newsfree365-caddy`, and scheduled sync workers—are defined in [ecosystem.config.cjs](file:///f:/RRC/policydrift/policydrift-news/ecosystem.config.cjs).

```bash
npm run pm2:start    # Start all services in production mode
npm run pm2:status   # Check process status
npm run pm2:logs     # Tail PM2 logs
npm run pm2:restart  # Restart services with --update-env
npm run pm2:stop     # Stop all services
```

### Health Checks
- **Web Portal:** `http://localhost:3050`
- **Admin Console:** `http://localhost:3055`
- **API Health:** `http://127.0.0.1:4050/health`
