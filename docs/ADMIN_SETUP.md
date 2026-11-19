# MEDORA — Admin Account Setup

## Default demo account

| Field | Value |
|---|---|
| Sign-in URL | `#/admin` (Admin link in the top bar) |
| Email | `admin@medora.health` |
| Password | `Medora@2025` |

The account is created by `scripts/seed.ts` with bcrypt (cost 12) hashing.

## Change the admin password

### Option A — one-off script

```bash
bun -e "
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const db = new PrismaClient();
(async () => {
  const hash = await bcrypt.hash('YOUR-NEW-STRONG-PASSWORD', 12);
  await db.adminUser.update({
    where: { email: 'admin@medora.health' },
    data: { passwordHash: hash },
  });
  console.log('password updated');
  await db.\$disconnect();
})();
"
```

### Option B — add more administrators

```bash
bun -e "
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const db = new PrismaClient();
(async () => {
  await db.adminUser.create({
    data: {
      email: 'editor@medora.health',
      name: 'Content Editor',
      role: 'EDITOR',
      passwordHash: await bcrypt.hash('STRONG-PASSWORD', 12),
    },
  });
  console.log('editor created');
  await db.\$disconnect();
})();
"
```

Roles: `ADMIN` (full access) and `EDITOR` (same console access — tighten
role-specific authorization in `src/app/api/admin/*` if you need finer-grained
permissions for a real deployment).

## Security notes

- Sessions are JWTs (12-hour expiry) stored in httpOnly, SameSite=strict cookies;
  they are sent only to same-origin API routes.
- Login attempts are rate-limited to 5 per 5 minutes per IP.
- Every sign-in and data mutation is recorded in the **Activity Log**
  (Admin console → Activity Log).
- If a session is compromised, rotate `JWT_SECRET` — all cookies are invalidated
  immediately (they are signed with it).
- Disable an account by setting `isActive = false` — the user is logged out on
  their next request.

## What you can manage from the console

| Section | Capabilities |
|---|---|
| Overview | Live counts, 7-day booking chart, recent activity |
| Appointments | Confirm / reject / cancel / complete / reschedule, search by reference, phone or name, patient request approval |
| Doctors | Create/edit profiles (bilingual), photo upload, consultation fee, weekly availability (real bookable slots), featured flag, deactivate |
| Departments | Bilingual content, icon, image, services & highlights, display order, visibility |
| Services / Packages / Testimonials / Articles / Gallery | Full bilingual CRUD with image upload |
| Notifications | Admin inbox (new bookings, patient requests, contact messages) |
| Site Settings | Brand, hero copy, contact info, hours, SEO, social links — all bilingual |
| Activity Log | Complete audit trail |
