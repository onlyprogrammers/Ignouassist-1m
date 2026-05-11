# Tech Stack

## Framework & Runtime
- **Next.js** (v16) with App Router – React framework for SSR/SSG and API routes
- **React** 18 with TypeScript (strict mode)
- **Node.js** runtime for all API routes (`export const runtime = 'nodejs'`)

## Styling
- **Tailwind CSS** v3 with CSS variables for theming
- **shadcn/ui** – Component library built on Radix UI primitives (style: "default", base color: neutral)
- **Geist** font (sans + mono) from Vercel
- **Framer Motion** for animations
- **lucide-react** for icons
- **tailwind-merge** + **clsx** via `cn()` utility in `lib/utils.ts`

## Database
- **PostgreSQL** on AWS RDS (ap-south-1) via the `pg` package
- No ORM – raw SQL queries using parameterized statements
- Two query helpers in `lib/db.ts`:
  - `query()` – throws if DB disabled
  - `queryOptional()` – returns `null` if DB disabled or query fails (graceful degradation)
- DB can be toggled via `IGNOU_DB_ENABLED=true` env var
- Supports both `DATABASE_URL` and individual `RDS_*` env vars
- SSL enabled by default using `global-bundle.pem`

## Authentication
- Custom session-based auth (no NextAuth) in `lib/auth.ts`
- HMAC-SHA256 signed tokens stored in `ignou_session` httpOnly cookie
- Passwords hashed with `crypto.scryptSync`
- Session token read server-side in API routes via `readSessionToken()`

## Payments
- **Stripe** (test mode) for checkout sessions
- Amounts stored and processed in **paise** (INR × 100)

## File Storage
- **AWS S3** via `@aws-sdk/client-s3` for material file uploads
- Presigned URLs for direct client uploads (`/api/uploads/presign`)

## Key Libraries
| Library | Purpose |
|---|---|
| `zod` | Schema validation |
| `react-hook-form` + `@hookform/resolvers` | Form handling |
| `cheerio` + `axios` | Web scraping for IGNOU data |
| `recharts` | Admin analytics charts |
| `sonner` | Toast notifications |
| `next-themes` | Dark/light mode |
| `jspdf` + `html2canvas` | PDF generation |
| `@vercel/analytics` | Site analytics |
| `date-fns` | Date utilities |

## Common Commands

```bash
# Development
npm run dev          # Start dev server (Next.js)

# Production
npm run build        # Build for production
npm run start        # Start production server

# Code quality
npm run lint         # Run Next.js ESLint

# Database
npm run db:init      # Initialize DB schema
npm run db:test      # Test DB connection
npm run db:diagnose  # Diagnose DB issues
```

> Package manager: **pnpm** (lockfile is `pnpm-lock.yaml`). Use `pnpm` for installing dependencies.

## Environment Variables
Key vars required (see `env.sample`):
- `IGNOU_DB_ENABLED` – enable/disable DB
- `RDS_HOST`, `RDS_USER`, `RDS_PASSWORD`, `RDS_DATABASE` – PostgreSQL connection
- `AUTH_SECRET` – HMAC secret for session tokens
- `STRIPE_SECRET_KEY` – Stripe API key
- `NEXT_PUBLIC_SITE_URL` – canonical site URL
- `MATERIALS_S3_BUCKET` – S3 bucket for material uploads
