<div align="center">
  <br />
  <pre style="color:#34d399; font-size: 20px; font-weight: bold;">
  ╔═══════════════════════════════╗
  ║       PgDump Monitor          ║
  ║  PostgreSQL Backup Manager    ║
  ╚═══════════════════════════════╝
  </pre>
  <p>
    <strong>Modern web-based PostgreSQL monitoring & backup tool</strong>
    <br />
    Built with Next.js · Tailwind CSS · Neon Dark Theme
  </p>
  <p>
    <sub>Made with ♥ by Kanedi · 2026</sub>
  </p>
  <br />
</div>

---

## Overview

**PgDump Monitor** is a sleek, dark-themed web dashboard for managing PostgreSQL database backups. Connect to multiple PostgreSQL instances (Docker or direct), browse databases, view table details, and trigger `pg_dump` backups — all from a beautiful browser interface.

---

## ✨ Features

### 🔌 Multi-Connection Management
- **Multiple PostgreSQL connections** — Save and switch between different database servers
- **Docker & Direct support** — Connect via `docker exec` (no need to install pg_dump locally) or direct host connection
- **Connection profiles** — Name, host, port, credentials per connection
- **Quick switcher** — Change active connection from the header dropdown
- **Test connection** — Validate credentials before saving

### 📊 Dashboard & Monitoring
- **Live status** — PostgreSQL version, uptime, total databases, total size
- **Quick stats** — Database count, total tables, dumps taken, total storage
- **Database list** — Sortable by size, search/filter by name
- **Top databases** — Quick overview of largest databases
- **Real-time connection status** — Green/red indicator in header

### 🗄️ Database Explorer
- **Per-database details** — Click any database to see its tables
- **Table information** — Table names, sizes, column counts, estimated rows
- **Size breakdown** — Sorted by table size (largest first)

### 💾 Backup (pg_dump)
- **One-click dump** — Trigger `pg_dump` for any database
- **Docker integration** — Runs `pg_dump` inside the container via `docker exec`, then copies to host
- **Custom dump directory** — Configure where dump files are saved (via Settings)
- **Dump history** — Full log of all dumps with timestamps and file sizes
- **Download dumps** — Direct download of any `.sql` dump file from the browser

### ⚙️ Settings
- **Custom dump directory** — Choose any writable path for your dump files
- **Persistent configuration** — Settings saved to `/tmp/pgdump/settings.json`

### 🎨 UI / UX
- **Dark glassmorphism theme** — Modern, premium aesthetic
- **Neon accents** — Emerald-to-cyan gradient glow effects
- **Fully responsive** — Works on desktop, tablet, and mobile
- **Search & filter** — Quickly find databases by name
- **Loading skeletons** — Smooth loading states
- **Toast notifications** — Success/error feedback for dump operations
- **SVG favicon** — Custom neon "D" monitor icon

---

## 🖥️ Screenshots

```
┌─────────────────────────────────────────────────────┐
│  🗄️  PgDump Monitor        [Local PG] ● Connected  │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────────┐│
│  │ Server   │ │ Quick    │ │ Top Databases        ││
│  │ Status   │ │ Stats    │ │ 1. payschool  2.3GB ││
│  │ ✅ Conn  │ │ 5 DBs    │ │ 2. kurban     1.1GB ││
│  │ v16.2    │ │ 42 Tbls  │ │ 3. travel     890MB ││
│  └──────────┘ └──────────┘ └──────────────────────┘│
│                                                      │
│  🔍 Search databases...                             │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐      │
│  │ payschool  │ │   kurban   │ │   travel   │      │
│  │ 2.3 GB     │ │  1.1 GB    │ │  890 MB    │      │
│  │ [Dump]     │ │  [Dump]    │ │  [Dump]    │      │
│  └────────────┘ └────────────┘ └────────────┘      │
│                                                      │
│  Dump History                                        │
│  ┌────────────────────────────────────────────────┐ │
│  │ 📁 payschool_2026-05-21.sql        2.3GB  [⬇] │ │
│  │ 📁 kurban_2026-05-20.sql           1.1GB  [⬇] │ │
│  └────────────────────────────────────────────────┘ │
│  ──────────────────────────────────────────────────  │
│         Made with ♥ by Kanedi · 2026                │
└─────────────────────────────────────────────────────┘
```

---

## 📋 Prerequisites

| Tool | Required | Notes |
|------|----------|-------|
| **Node.js** | v18+ | Runtime |
| **npm** | v9+ | Package manager |
| **PostgreSQL** | 12+ | Target database(s) |
| **pg_dump** | optional | Not needed if using Docker connections |

---

## 🚀 Getting Started

### 1. Install Dependencies

```bash
cd /path/to/pgdump-monitor
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### 3. Production Build

```bash
npm run build
npm start
```

---

## 🔧 Configuration

### Default PostgreSQL Connection

The app auto-creates a default connection for a local Docker PostgreSQL:

| Setting | Default Value |
|---------|---------------|
| Type | `docker` |
| Host | `localhost` |
| Port | `5432` |
| User | `postgres` |
| Password | `123456` |
| Container | `postgres-kane` |

> **Note:** Connection configs are stored at `/tmp/pgdump/connections.json`.

### Adding a New Connection

1. Click the connection name in the header dropdown
2. Select **"Manage Connections"** → **"Add Connection"**
3. Fill in: Name, Type (Docker/Direct), Host, Port, User, Password
4. If Docker type, provide the container name
5. Click **"Test Connection"** to verify, then **"Save"**

### Custom Dump Directory

1. Click the ⚙️ **Settings** icon in the header
2. Enter your desired path (e.g., `/Users/yourname/dumps`)
3. Click **"Save Settings"**

> Dump files are stored at the configured directory with filenames like:  
> `connection_dbname_2026-05-21T07-37-01-007Z.sql`

---

## 🌐 API Routes

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/status` | GET | PostgreSQL server status & version |
| `/api/databases` | GET | List all databases with sizes |
| `/api/databases/[name]` | GET | Database detail with table info |
| `/api/dump` | POST | Trigger pg_dump for a database |
| `/api/dumps` | GET | List dump history |
| `/api/dumps/download` | GET | Download a dump file |
| `/api/connections` | GET | List all saved connections |
| `/api/connections` | POST | Create new connection |
| `/api/connections/[id]` | PUT | Update a connection |
| `/api/connections/[id]` | DELETE | Delete a connection |
| `/api/connections/active` | GET | Get active connection |
| `/api/connections/active` | PUT | Switch active connection |
| `/api/settings/dump-directory` | GET | Get app settings |
| `/api/settings/dump-directory` | PUT | Update app settings |

---

## 🧱 Tech Stack

| Technology | Purpose |
|------------|---------|
| **Next.js 16** | React framework (App Router) |
| **TypeScript** | Type safety |
| **Tailwind CSS v4** | Utility-first styling |
| **node-postgres (pg)** | PostgreSQL client |
| **Docker** | Containerized PostgreSQL |


## 📁 Project Structure

```
testcli/
├── public/
│   ├── favicon.svg          # Neon "D" monitor favicon
│   └── apple-icon.svg       # Apple touch icon
├── src/
│   ├── app/
│   │   ├── layout.tsx       # Root layout with metadata
│   │   ├── page.tsx         # Main dashboard page
│   │   ├── globals.css      # Global styles (dark theme)
│   │   └── api/
│   │       ├── status/route.ts
│   │       ├── databases/route.ts
│   │       ├── databases/[name]/route.ts
│   │       ├── dump/route.ts
│   │       ├── dumps/route.ts
│   │       ├── dumps/download/route.ts
│   │       ├── connections/route.ts
│   │       ├── connections/[id]/route.ts
│   │       ├── connections/active/route.ts
│   │       └── settings/dump-directory/route.ts
│   ├── components/
│   │   ├── StatusCard.tsx         # Server status display
│   │   ├── DatabaseCard.tsx       # Database summary card
│   │   ├── DumpHistoryCard.tsx    # Dump history list
│   │   ├── ConnectionSwitcher.tsx # Connection dropdown
│   │   ├── ConnectionManager.tsx  # Manage connections modal
│   │   └── SettingsModal.tsx      # Settings modal
│   └── lib/
│       ├── db.ts                  # Database query helpers
│       ├── connections.ts         # Connection config manager
│       └── settings.ts            # App settings manager
├── package.json
└── README.md
```

---

## 📝 Notes

- **Dump files** are stored on the host filesystem at your configured dump directory
- **Dump history** is tracked in `dump_history.json` alongside the dump files
- For **Docker connections**, `pg_dump` runs inside the container — no local install needed
- For **direct connections**, `pg_dump` must be installed on the host machine

---

<div align="center">
  <sub>
    Built with Next.js · Tailwind CSS · PostgreSQL
    <br />
    Made with ♥ by <strong>Kanedi</strong> · 2026
  </sub>
</div>
