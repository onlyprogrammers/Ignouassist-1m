# IGNOU Study Guide App Architecture And Implementation Blueprint

This document maps the current app and gives a focused prompt for implementing the next phase: stronger database structure, user access rules, material search, SEO, upload flow, and UI quality.

## Current App Graph

```mermaid
flowchart TD
  Visitor["Visitor / student"] --> PublicUI["Public pages: home, search, assignments, notes, resources, previous papers, blog"]
  Student["Signed-in student"] --> ProfileUI["Profile pages: dashboard, purchases, uploads, settings"]
  Student --> UploadUI["Upload material pages: /materials and /upload-material"]
  Admin["Admin user"] --> AdminUI["Admin pages: dashboard, materials, users, payments, analytics, AI import, support"]

  PublicUI --> SearchPage["/search"]
  PublicUI --> MaterialPages["Material listing and detail pages"]
  PublicUI --> SEO["SEO helpers, sitemap, robots, metadata"]

  SearchPage --> MaterialsLib["lib/materials.ts"]
  MaterialPages --> MaterialsLib
  ProfileUI --> UserAPIs["/api/user/*"]
  UploadUI --> UploadAPIs["/api/uploads/*"]
  UploadUI --> MaterialsAPI["/api/materials"]
  AdminUI --> AdminAPIs["/api/admin/*"]

  MaterialsAPI --> MaterialsLib
  UserAPIs --> AuthServer["lib/auth-server.ts"]
  AdminAPIs --> AuthCookie["signed session cookie role check"]
  UploadAPIs --> Storage["S3 storage, PdfRest fallback, Imgbb thumbnail fallback"]
  MaterialsLib --> DB["Postgres database"]
  AdminAPIs --> DB
  UserAPIs --> DB

  MaterialPages --> ThumbnailAPI["/api/materials/[id]/thumbnail"]
  ThumbnailAPI --> PdfFetch["lib/pdf-fetch.ts"]
  ThumbnailAPI --> PdfRender["lib/pdf-thumbnail.ts"]
  PdfRender --> Storage

  MaterialPages --> DownloadAPI["/api/materials/[id]/download"]
  DownloadAPI --> AccessCheck["free, entitlement, or active subscription"]
  AccessCheck --> DB
  DownloadAPI --> SourceFile["material file_url"]

  MaterialPages --> CheckoutAPI["/api/payments/checkout"]
  CheckoutAPI --> Razorpay["Razorpay payment links"]
  Razorpay --> PaymentSession["/api/payments/session"]
  PaymentSession --> Entitlements["material_entitlements"]
  Entitlements --> DB

  PublicUI --> AnalyticsAPI["/api/analytics/visit"]
  AnalyticsAPI --> Visits["page_visits"]
  Visits --> DB

  PublicUI --> AIUI["AI study assistant"]
  AIUI --> AIAPIs["/api/ai/*"]
  AIAPIs --> Knowledge["knowledge_chunks, ai_cache, ai_generated_content"]
  Knowledge --> DB
```

## Database Relationship Graph

```mermaid
erDiagram
  users ||--o{ auth_verifications : verifies
  users ||--o{ user_sessions : owns
  users ||--o{ account_activity : records
  users ||--o{ user_subscriptions : subscribes
  users ||--o{ marketplace_materials : uploads
  users ||--o{ download_history : downloads
  users ||--o{ material_entitlements : receives
  users ||--o{ payments : pays
  users ||--o{ contact_messages : sends
  users ||--o{ ai_generated_content : creates

  marketplace_materials ||--o{ download_history : downloaded_as
  marketplace_materials ||--o{ material_entitlements : unlocked_by
  marketplace_materials ||--o{ payments : purchased_as

  page_visits }o--|| admin_analytics : reports_to
  knowledge_chunks }o--|| ai_cache : supports
```

## Main Data Tables

`users`: student and admin accounts, profile data, role, account status, verification data, Google identity.

`user_sessions`: active sessions, token hash, IP/device, expiry, revoke status.

`marketplace_materials`: uploaded and imported materials. Important fields are `status`, `material_type`, `programme`, `course_code`, `semester`, `access_type`, `price_paise`, `file_url`, `preview_url`, `thumbnail_url`, and counters.

`material_entitlements`: paid access records that let a signed-in user download a paid material.

`payments`: Razorpay payment link/session tracking. The column names still say `stripe_*`, but the live code uses Razorpay IDs.

`download_history`: student download tracking.

`page_visits`: public traffic analytics.

`contact_messages`: support tickets.

`knowledge_chunks`, `ai_cache`, `ai_generated_content`: AI assistant and generated content support.

## Access Matrix

| Area | Anonymous visitor | Signed-in student | Admin |
| --- | --- | --- | --- |
| Browse/search approved material | Yes | Yes | Yes |
| Download free material | Yes, but not linked to history | Yes, with history | Yes |
| Download paid material | No | Yes, after entitlement or active subscription | Admin depends on route/session use |
| Upload material | UI is sign-in focused, API accepts optional session and stores pending | Yes, pending review | Yes |
| See own profile, purchases, sessions | No | Yes | Own account only unless using admin pages |
| Review/approve/delete materials | No | No | Yes |
| View users, payments, analytics, support tickets | No | No | Yes |
| AI assistant/generation | Public routes exist, user binding depends on each route | Yes where session is used | Yes |

## Current Strengths

- Clear app-router structure with public pages, API routes, admin pages, and profile pages.
- Materials have a single core table and reusable listing/search helpers in `lib/materials.ts`.
- Paid download flow checks entitlement or subscription before serving files.
- Sitemap already includes static pages, blog pages, dynamic programme pages, material pages, and previous-paper pages.
- Upload flow supports direct files, public URLs, S3, PdfRest fallback, and thumbnail generation.
- Admin panel covers review, user management, payments, analytics, support, and AI import.

## High Priority Gaps

1. Replace ad hoc text search with a real Postgres search layer.
   - Add `tsvector` or trigram indexes for title, description, programme, course code, semester, subject, and tags.
   - Keep the current search scoring as fallback only.

2. Normalize payments naming.
   - Current DB fields are named `stripe_checkout_session_id` and `stripe_payment_intent_id`, but Razorpay is used.
   - Add Razorpay-named columns or create a migration path so future code is easier to understand.

3. Harden upload access.
   - Make `/api/materials` POST require a real signed-in user for student uploads.
   - Keep admin/import routes separate for bulk imports.
   - Add rate limits and file validation limits for upload APIs.

4. Complete thumbnail reliability.
   - Store real image URLs only in `thumbnail_url`.
   - Keep PDF URLs only in `file_url` or `preview_url`.
   - Run a backfill job for existing rows where thumbnail is missing or points to a PDF.

5. Improve admin authorization.
   - Move repeated admin checks into one helper.
   - Prefer DB-validated sessions for sensitive admin writes.

6. Add indexes for the actual query patterns.
   - `marketplace_materials(status, material_type, programme, course_code, created_at desc)`.
   - `marketplace_materials(status, programme, semester, course_code)`.
   - `payments(user_id, status, created_at desc)`.
   - `download_history(user_id, downloaded_at desc)`.
   - `material_entitlements(user_id, material_id, expires_at)`.

7. Add SEO structured data.
   - Material detail pages should emit `CreativeWork` or `Product` JSON-LD.
   - FAQ and blog pages should emit matching schema.
   - Search result pages should keep canonical URLs and avoid indexing low-quality empty queries.

8. Make UI consistent and accessible.
   - Use focus states on every card and actionable control.
   - Keep card image/text ratios consistent by section.
   - Avoid oversized headings on utility pages.
   - Check mobile cards for tap target size and text overflow.

## Recommended Implementation Phases

### Phase 1: Data And Access Foundation

- Add DB migrations for indexes, payment column naming, upload ownership, and thumbnail health.
- Centralize role checks: `requireUser`, `requireAdmin`, `requireVerifiedUser`.
- Require sign-in for student material uploads.
- Add tests for download access: free, paid without purchase, paid with entitlement, active subscription.

### Phase 2: Search Engine

- Add `search_document` generated column or maintained `tsvector`.
- Add weighted fields: course code > title > programme > subject > description > tags.
- Add `/api/search/suggest` for course/programme suggestions.
- Track search queries and empty-result terms for admin SEO/content decisions.

### Phase 3: Material Lifecycle

- Use statuses: `draft`, `pending`, `approved`, `rejected`, `archived`.
- Add admin review notes and rejection reason.
- Add duplicate detection by normalized file URL and course metadata.
- Run thumbnail generation asynchronously or in small batches to avoid Vercel timeouts.

### Phase 4: SEO And Content Growth

- Add canonical metadata and JSON-LD to material detail, programme, notes, assignments, and previous-paper pages.
- Add noindex for upload/profile/admin/cart/payment pages.
- Generate sitemap entries for high-value searchable combinations only.
- Add internal links from programme pages to courses, semesters, notes, assignments, and papers.

### Phase 5: Interface Quality

- Make material cards section-aware: compact grid cards for listings, richer cards for detail/suggested areas.
- Keep at least 3 cards per row on small mobile only where content remains readable.
- Add skeleton loaders for material lists and search results.
- Use smaller headings and denser layouts on resources, programme, profile, and admin utility pages.

### Phase 6: Operations

- Add environment checks for DB, S3, Imgbb, Razorpay, Google auth, OpenAI, and site URL.
- Add admin health page showing configured/missing services without exposing secrets.
- Add error logging with sanitized messages.
- Add backup/export scripts for materials, users, payments, and contact messages.

## Implementation Prompt

Use this prompt for the next implementation pass:

```text
You are working on the IGNOU Study Guide Next.js app.

Goal:
Upgrade the app into a reliable study-material marketplace with strong data relationships, student access rules, fast material discovery, SEO-ready public pages, polished mobile UI, and safe admin workflows.

Current architecture:
- Next.js app router.
- Postgres database via lib/db.ts and db/schema.sql.
- Main material data lives in marketplace_materials.
- Auth uses signed session cookies plus user_sessions for validation.
- Public material reads use lib/materials.ts.
- Upload APIs live under app/api/uploads and app/api/materials.
- Paid access uses Razorpay payment links, payments table, and material_entitlements.
- Admin APIs live under app/api/admin.
- SEO helpers live in lib/seo.ts and app/sitemap.ts.

Required work:
1. Database:
   - Add migrations for search indexes, material query indexes, payment naming cleanup, upload ownership, review notes, and thumbnail health.
   - Keep existing data safe.
   - Do not break current marketplace_materials reads.

2. Access:
   - Create shared helpers requireUser, requireVerifiedUser, and requireAdmin.
   - Require signed-in users for student uploads.
   - Keep public approved-material browsing open.
   - Keep paid downloads locked unless user has material_entitlements or active user_subscriptions.

3. Search:
   - Replace slow LIKE-heavy search with weighted Postgres full-text search and/or trigram search.
   - Weight exact course-code matches highest.
   - Add fast programme/course suggestions.
   - Add empty-search analytics for admin content planning.

4. Materials:
   - Make thumbnail_url store image URLs only.
   - Generate or backfill thumbnails for PDFs using the existing thumbnail pipeline.
   - Keep PDF URLs in file_url or preview_url, not thumbnail_url.
   - Add moderation fields and admin review notes.

5. SEO:
   - Add canonical URLs and JSON-LD for material pages, programme pages, blog, FAQ, notes, assignments, and previous papers.
   - Keep upload, profile, cart, checkout, admin, and payment session pages noindex.
   - Update sitemap to include only useful public URLs.

6. UI:
   - Keep material cards equal height inside each section.
   - Make cards keyboard focusable.
   - Use responsive ratios: image-heavy cards for visual grids, denser cards for admin/profile.
   - Reduce oversized text on utility pages.
   - Add loading skeletons and empty states.

7. Quality:
   - Add tests for upload permission, paid download access, search ranking, sitemap output, and thumbnail URL selection.
   - Run typecheck and build.
   - Do not expose secrets in logs or client code.

Acceptance criteria:
- Public visitors can search and browse approved material quickly.
- Signed-in students can upload material and see upload status.
- Admin can approve, reject, delete, and backfill thumbnails.
- Paid materials cannot be downloaded without purchase/subscription.
- Material thumbnails load on Vercel because only real image URLs are rendered in image slots.
- SEO pages have canonical metadata, sitemap entries, and structured data.
- Mobile cards are attractive, equal-height, focusable, and readable.
```

## Immediate Next Checklist

- Run a thumbnail health query for rows where `thumbnail_url` ends in `.pdf` or contains Google Drive PDF links.
- Add the missing DB indexes before adding more search features.
- Add shared auth helpers before changing more admin or upload routes.
- Convert payment column naming before expanding payment history.
- Add search analytics before content growth, so new pages are guided by real searches.

## Implemented Update Pass: 2026-08-22

- Added shared access helpers in `lib/access-control.ts`.
- Required signed-in users for student material submission and upload APIs.
- Centralized admin checks on materials, payments, summary, analytics, users, and AI import stats APIs.
- Added moderation fields, material query indexes, full-text/trigram search indexes, payment indexes, and Razorpay-friendly payment columns.
- Updated material search to rank with Postgres full-text search while preserving the existing flexible matching fallback.
- Hardened material creation so `thumbnail_url` stores image URLs only.
- Updated Razorpay checkout/session code to write Razorpay-named fields alongside legacy payment columns.
