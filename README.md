# When Not To Meet

Find meeting times by collecting when participants are **unavailable** — not when they're free.

## Tech Stack

- **Frontend:** Next.js 15, TypeScript, Tailwind CSS
- **Backend:** Next.js API routes
- **Database:** PostgreSQL, Prisma ORM
- **Deployment:** Vercel compatible

## Prerequisites

- Node.js 20+
- Docker (for local PostgreSQL)

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

### 3. Start PostgreSQL

```bash
npm run db:up
```

### 4. Run migrations (after Phase 2)

```bash
npm run db:migrate
```

### 5. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Database Scripts

| Script | Description |
|--------|-------------|
| `npm run db:up` | Start PostgreSQL via Docker |
| `npm run db:down` | Stop PostgreSQL container |
| `npm run db:migrate` | Apply Prisma migrations |
| `npm run db:seed` | Seed sample data |
| `npm run db:studio` | Open Prisma Studio |

## Deployment (Vercel)

1. Push to GitHub and import the repo in Vercel.
2. Add a PostgreSQL database (Vercel Postgres, Neon, Supabase, etc.).
3. Set environment variables:
   - `DATABASE_URL` — PostgreSQL connection string
   - `NEXT_PUBLIC_APP_URL` — your production URL (e.g. `https://your-app.vercel.app`)
4. Deploy. Prisma client is generated automatically via the `postinstall` script.
