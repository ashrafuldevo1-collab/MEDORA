# MEDORA — Advanced Medical Center
### Premium Hospital, Healthcare & Medical Management Platform
### প্রিমিয়াম হাসপাতাল ও মেডিকেল ম্যানেজমেন্ট প্ল্যাটফর্ম

**Tagline:** "Care Beyond Expectations." — "প্রত্যাশার বাইরে যত্ন।"

Developed by **7one Studio** as a premium international portfolio project.
MEDORA is a fictional premium private hospital in Gulshan, Dhaka. All doctors, patients,
appointments and insurance names are synthetic demo data.

---

## English

### Overview

MEDORA is a full-stack, production-style healthcare platform:

- **Public site** — cinematic homepage, doctors & departments, services, diagnostics,
  emergency care, health packages, facilities, insurance, news, articles, gallery,
  contact, FAQ, privacy & terms (23 public views).
- **Appointment engine** — 5-step booking wizard with real-time slot availability,
  double-booking prevention (DB transaction), reference tracking, cancellation and
  reschedule requests. No registration required to book.
- **Patient portal** — passwordless sign-in with phone + appointment reference;
  upcoming/history appointments, notifications, cancellation/reschedule requests.
- **Admin console** (`#/admin`) — live dashboard statistics, full appointment
  management (confirm/reject/cancel/complete/reschedule), doctor CRUD with weekly
  availability editor, department CRUD, services/packages/testimonials/articles/gallery
  management, site settings (bilingual), notifications inbox and an audit log.
- **Bilingual** — English + বাংলা everywhere, including the admin console.
- **Themes** — premium light and dark mode, persisted.

### Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) + TypeScript 5 |
| Styling | Tailwind CSS 4 + shadcn/ui (New York) |
| Animation | Framer Motion |
| Database | Prisma ORM + SQLite (dev) — see deployment notes for PostgreSQL |
| Auth | JWT (jose) in httpOnly SameSite=strict cookies, bcrypt password hashing |
| Validation | Server-side sanitization + validation on every API route |
| Fonts | Inter, Playfair Display, Hind Siliguri (Bangla) |

### Architecture notes

- The whole site is a single-route SPA (`src/app/page.tsx`) using a hash router
  (`#/doctors`, `#/admin`, ...) — perfect for sandbox previews and static hosting
  of the shell.
- All data flows through REST APIs under `src/app/api/*` (no server actions).
- Admin APIs are protected by `src/middleware.ts` (JWT verification at the edge)
  plus per-route session checks. Mutations check the Origin header; cookies are
  httpOnly + SameSite=strict.
- In-memory rate limiting protects login, booking, tracking and contact endpoints.
- Audit trail: every admin mutation writes to `ActivityLog`; patients get
  `Notification` records for status changes.

### Project structure

```
prisma/schema.prisma          # 16 models (AdminUser, Doctor, Department, Appointment, ...)
scripts/seed.ts               # bilingual demo data seeder  (bun scripts/seed.ts)
scripts/gen-image-map.ts      # regenerates src/lib/images.ts from scripts/img pools
src/app/api/                  # REST API: public, patient, admin
src/components/medora/        # UI system: header, footer, cards, admin console, views/*
src/lib/                      # i18n, hash router, api client, auth, rate-limit, types
```

### Local setup

```bash
# 1. Install dependencies
bun install

# 2. Configure environment
cp .env.example .env      # then edit if needed

# 3. Push the schema and seed demo data
bun run db:push
bun scripts/seed.ts

# 4. Start the dev server
bun run dev               # http://localhost:3000
```

### Accounts

| Role | Where | Credentials |
|---|---|---|
| Admin | `#/admin` | `admin@medora.health` / `Medora@2025` |
| Patient | `#/patient` | any phone + reference pair created by a booking (e.g. the seeded `+8801711000001` + its reference — check the DB, or simply make a booking) |
| Tracking | `#/track` | appointment reference + phone |

Change the admin password immediately for any real deployment (see
`docs/ADMIN_SETUP.md`).

### Key demo flows to try

1. Book an appointment: Home → Book Appointment → pick department → doctor →
   a day the doctor actually works → an available slot → patient details → review.
   You receive a reference like `MDR-20261119-08NO`.
2. Track it at `#/track` with reference + phone, then request reschedule/cancel.
3. Sign in at `#/admin`, confirm the booking, edit doctors' weekly availability and
   watch public slot lists change instantly.
4. Toggle বাংলা / dark mode — everything translates.

### Security & privacy (implemented)

- bcrypt (cost 12) password hashing; JWT sessions (12 h admin / 7 d patient) in
  httpOnly, SameSite=strict cookies (Secure in production).
- Edge middleware guards `/api/admin/*`; per-route session verification.
- Server-side sanitization/validation on all inputs; parameterized queries via
  Prisma (SQL-injection safe); React escapes output (XSS).
- Origin checking on mutating requests; rate limiting on auth/booking/tracking.
- Minimal personal data collected (name, phone, optional email). No clinical
  records, prescriptions or diagnostic reports are stored — by design.
- Activity log for every admin action.

> This project is a portfolio demo and does not claim HIPAA/GDPR/clinical
> compliance. Do a real compliance review before operating on live patient data.

---

## বাংলা

### সংক্ষিপ্ত পরিচিতি

MEDORA একটি সম্পূর্ণ ফুল-স্ট্যাক প্রিমিয়াম হাসপাতাল ব্যবস্থাপনা প্ল্যাটফর্ম:

- **পাবলিক ওয়েবসাইট** — সিনেমাটিক হোমপেজ, ডাক্তার ও বিভাগ, সেবাসমূহ, ডায়াগনস্টিকস,
  ইমার্জেন্সি, স্বাস্থ্য প্যাকেজ, সুবিধাসমূহ, ইনস্যুরেন্স, সংবাদ, নিবন্ধ, গ্যালারি,
  যোগাযোগ, FAQ, গোপনীয়তা ও শর্তাবলী — মোট ২৩টি পেজ।
- **অ্যাপয়েন্টমেন্ট ইঞ্জিন** — ৫ ধাপের বুকিং উইজার্ড, রিয়েল-টাইম স্লট, ডাবল বুকিং
  প্রতিরোধ (ডেটাবেস ট্রানজ্যাকশন), রেফারেন্স ট্র্যাকিং, বাতিল ও সময় পরিবর্তনের অনুরোধ।
  বুকিংয়ের জন্য কোনো রেজিস্ট্রেশন লাগে না।
- **পেশেন্ট পোর্টাল** — ফোন + রেফারেন্স দিয়ে পাসওয়ার্ডহীন লগইন; আসন্ন/পুরোনো
  অ্যাপয়েন্টমেন্ট, নোটিফিকেশন, বাতিল ও রিশিডিউল অনুরোধ।
- **অ্যাডমিন কনসোল** (`#/admin`) — লাইভ পরিসংখ্যান, সম্পূর্ণ অ্যাপয়েন্টমেন্ট
  ব্যবস্থাপনা, ডাক্তার/বিভাগ/সেবা/প্যাকেজ/প্রশংসাপত্র/নিবন্ধ/গ্যালারি CRUD,
  দ্বিভাষিক সাইট সেটিংস, নোটিফিকেশন ইনবক্স ও অডিট লগ।
- **দ্বিভাষিকতা** — ইংরেজি + বাংলা (অ্যাডমিন কনসোলসহ সব জায়গায়)।
- **থিম** — প্রিমিয়াম লাইট ও ডার্ক মোড, পছন্দ সংরক্ষিত থাকে।

### লোকাল সেটআপ

```bash
bun install
cp .env.example .env
bun run db:push
bun scripts/seed.ts
bun run dev    # http://localhost:3000
```

### অ্যাকাউন্ট

| ভূমিকা | কোথায় | ক্রেডেনশিয়াল |
|---|---|---|
| অ্যাডমিন | `#/admin` | `admin@medora.health` / `Medora@2025` |
| রোগী | `#/patient` | বুকিংয়ে ব্যবহৃত ফোন + রেফারেন্স নম্বর |
| ট্র্যাকিং | `#/track` | রেফারেন্স নম্বর + ফোন |

### নিরাপত্তা

- bcrypt (cost 12) পাসওয়ার্ড হ্যাশিং, httpOnly + SameSite=strict কুকিতে JWT সেশন।
- `/api/admin/*` মিডলওয়্যারে সুরক্ষিত; প্রতিটি মিউটেশনে অরিজিন যাচাই ও রেট-লিমিট।
- সার্ভার-সাইড ইনপুট যাচাই, Prisma প্যারামিটারাইজড কোয়েরি (SQL ইনজেকশন নিরাপদ)।
- প্রতিটি অ্যাডমিন কার্যক্রম অডিট লগে সংরক্ষিত।

> এটি একটি পোর্টফোলিও ডেমো — HIPAA/GDPR বা ক্লিনিক্যাল কমপ্লায়েন্সের কোনো দাবি
> করা হয় না। বাস্তব রোগীর তথ্য ব্যবহারের আগে প্রকৃত কমপ্লায়েন্স পর্যালোচনা করুন।

---

## Documentation

- `docs/DEPLOYMENT.md` — Vercel deployment, switching to PostgreSQL, database
  backup & recovery.
- `docs/ADMIN_SETUP.md` — admin account setup, password change, roles.
- `.env.example` — environment variables.

## Image credits

Photography is fetched via the Z.AI image-search service (sources include Unsplash,
123RF, Behance) and re-hosted on the OSS CDN (`z-cdn.chatglm.cn`). Admin can replace
any image via URL or by uploading files (stored in `public/uploads`).

© 2026 MEDORA — a fictional brand. Crafted by 7one Studio.
