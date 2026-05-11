# Project Structure

## Root Layout

```
/
├── app/                  # Next.js App Router (pages + API routes)
├── components/           # Shared React components
├── lib/                  # Server-side utilities and data access
├── hooks/                # Custom React hooks
├── db/                   # Database schema (schema.sql)
├── scripts/              # DB maintenance scripts (init, test, diagnose)
├── public/               # Static assets
├── styles/               # Global styles (if any beyond app/globals.css)
└── .kiro/                # Kiro AI config (steering, specs)
```

## `app/` – Pages & API Routes

Follows Next.js App Router conventions. Each folder is a route segment.

```
app/
├── layout.tsx            # Root layout (fonts, metadata, analytics)
├── globals.css           # Global CSS + Tailwind + CSS variable tokens
├── page.tsx              # Home page
├── admin/                # Admin panel (dashboard, users, materials, payments, analytics)
├── api/                  # API route handlers
│   ├── auth/             # signin, signup, logout, me
│   ├── admin/            # Admin-only endpoints (summary, users, materials, payments, analytics)
│   ├── materials/        # Marketplace materials CRUD
│   ├── payments/         # Stripe checkout + session
│   ├── uploads/          # S3 presign + URL-based upload
│   ├── courses/          # Course listings
│   ├── programmes/       # Programme listings
│   ├── gradecard/        # Grade card lookup
│   ├── prequetionpaper/  # Previous question papers
│   ├── scrape-*/         # Web scraping endpoints for IGNOU data
│   └── user/             # User profile + purchases
├── assignments/          # Assignment browser (nested: programme → semester → subject → slug)
├── materials/            # Materials marketplace pages
├── gradecard/            # Grade card page
├── cart/                 # Shopping cart
├── blog/                 # Blog listing + article pages
├── about/, contact/, faq/, career-guidance/, browse/
└── [other pages]
```

## `components/`

```
components/
├── ui/                   # shadcn/ui primitives (button, card, dialog, etc.) — do not edit manually
└── *.tsx                 # Feature/layout components (navbar, hero, product card, etc.)
```

- `components/ui/` is managed by shadcn/ui CLI. Add new primitives with `npx shadcn@latest add <component>`.
- Custom/feature components live directly in `components/`.

## `lib/`

Server-side modules only (not imported in client components directly):

| File | Purpose |
|---|---|
| `db.ts` | PostgreSQL client, `query()` / `queryOptional()` helpers |
| `auth.ts` | Session token creation/verification, password hashing |
| `materials.ts` | Marketplace material data access functions |
| `programmes.ts` | Programme/course data helpers |
| `utils.ts` | `cn()` Tailwind class merge utility (safe to import client-side) |
| `blog-data.ts` | Static blog content |
| `data.json` | Static reference data |
| `scrape-cache.ts` | DB-backed cache for scraped IGNOU data |
| `rds-auth-token.ts` | AWS IAM RDS auth token helper |

## `hooks/`

Client-side React hooks:
- `use-mobile.tsx` – responsive breakpoint detection
- `use-programme.ts` – programme data fetching
- `use-toast.ts` – toast notification hook

## Conventions

### API Routes
- All API routes export `runtime = 'nodejs'`
- Auth is checked by reading the `ignou_session` cookie via `readSessionToken()`
- Admin routes verify `role === 'admin'` from the session
- Always return `NextResponse.json()` with appropriate HTTP status codes
- Use `queryOptional()` for non-critical DB reads (graceful degradation when DB is down)

### Pages
- Server Components by default; add `'use client'` only when needed (interactivity, hooks, browser APIs)
- Client pages that need auth fetch `/api/auth/me` on mount
- Loading states use `loading.tsx` files or inline `Loader2` spinner from lucide-react

### Components
- Use `cn()` from `@/lib/utils` for conditional class merging
- Use shadcn/ui primitives from `@/components/ui` for all base UI elements
- Icons exclusively from `lucide-react`

### Database
- Always use parameterized queries — never interpolate user input into SQL strings
- Monetary values stored as **paise** (integer), converted to rupees only for display
- Material status flow: `pending` → `approved` | `rejected`

### Path Aliases
- `@/` maps to the project root (e.g., `@/lib/db`, `@/components/ui/button`)
