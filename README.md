# Doodlr

A playful, responsive **frontend demo** for small daycare centres, preschools,
coaching centres, art schools and chess schools. Not a K–12 ERP or a native app.

## Run locally

Requires Node.js 22.12+ (or a supported newer release) and npm.

```sh
npm install
npm run dev -- --host 127.0.0.1 --port 5174 --strictPort
```

Open **http://127.0.0.1:5174**. Keep the address/port consistent: browser storage
is scoped to an origin. This session's code lives in its isolated Copilot
worktree, not the main checkout; no commits, pushes or PRs are needed to run it.

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 5174 --strictPort
```

## Working demo features

- Dashboard counts derived from records, today's attendance, monthly dues and notices.
- Add, edit and search fictional learners, with groups/batches, guardian labels,
  authorised pickup names and assigned monthly fee plans.
- Daily attendance, daycare/preschool check-in and checkout. The simulated pickup
  workflow rejects names outside the authorised list and requires staff confirmation.
  A checked-in learner cannot be marked absent, or checked back in after pickup that day.
- Monthly institution fee plans; partial/full payment records, overpayment prevention,
  updated dues and downloadable **fictional text receipts**.
- Compose and view announcements; capture meals, naps and activity notes.
- Centre-type switch: coaching/art/chess use student/batch language and attendance;
  daycare/preschool additionally show care diary and pickup controls.
- Responsive layouts, native modal keyboard focus trapping and Escape dismissal,
  labelled forms, status/error feedback and reduced-motion support.

Sunny Meadow and every person in the seeded data are fictional. The interface is
for staff-oriented workflow demonstrations; there are no authenticated parent or
staff accounts. Centre-type switching changes the same demo's workflow, not tenants.

## Persistence and limitations

Changes persist across reloads in **localStorage in the same browser and origin**.
Nothing is sent to a backend. The demo automatically seeds eight fictional learners
and today's sample attendance on first use. On later days, attendance starts
unmarked; monthly dues are calculated from current plans and payments for that month.
Use **Reset demo** in the sidebar (or **How this works → Reset demo** on mobile)
to restore fresh sample data. Reset asks for confirmation and
replaces only Doodlr's storage key.

Storage failures are shown explicitly; in-memory changes may then be lost on reload.
Invalid saved data is not overwritten automatically: a recovery screen offers reset.
Browser storage is not encrypted, synced or backed up and is readable by scripts on
the same origin. **Do not enter real children's or guardians' information.**
Clearing browser data also removes the demo. There is no history import/export.

Payments only record a fictional method and amount; they do not charge money or
connect to a bank, UPI gateway or subscription service. Receipts are not tax invoices.
Notices are local posts, not delivered emails/SMS/push notifications. Pickup checks
compare fictional names, not real identities. Diary notes are not sent to parents.

Fees use current assigned plans for the current calendar month, without proration,
credits, late fees, refunds, historic plan snapshots or automatic payment reconciliation.
Lowering a plan below an already-paid amount sets dues to zero; no credit is issued.
Changing centre type preserves records, including previously saved diary/pickup data.
The demo is one centre in one browser, not a multi-tenant product.

## Checks and screenshots

```sh
npm run build
npx playwright install chromium
npm test
```

The Playwright suite checks record creation/edit/search/reload/reset, attendance
and rejected/accepted pickups, fractional partial payments and settlement,
receipt download, fee-plan changes, notices/diary, centre types, corrupt or
unavailable storage, modal keyboard dismissal and 390px/320px layouts.
Screenshots are generated at `test-results/doodlr-desktop.png` and
`test-results/doodlr-mobile.png` (ignored by Git). The tests start their own local
server on port 4173. No production server or external services are used.

## Product and production work

Intended price: **₹1 per active child/student per month**, paid by the institution.
Ten million paying students would yield ₹1 crore/month in gross subscription revenue
before costs. Institution fee plans in the demo are separate from this subscription.
This is a business ambition, not a usage or revenue claim. Free infrastructure
capacity, low support overhead and unit economics still need validation.

Before handling real child data, implement and review a backend, self-service
onboarding, authentication, role-based access, tenant isolation, guardian verification,
audit trails, encryption in transit and at rest, secure key management, retention
and deletion policies, backups/recovery and applicable child-data safeguards.
Determine relevant legal obligations with qualified counsel. No GDPR compliance,
end-to-end encryption, security certification, company registration or legal
credentials are claimed by this demo.

Production deployment, monitoring, subscription billing and operational cost modelling
remain work. Native Android and iOS apps are future goals; responsive web does not
complete them. Transport, payroll, exams, AI, hosted video and paid messaging
integrations are intentionally out of scope.

## Structure

React + TypeScript + Vite, with Lucide icons and original inline SVG garden
characters. `src/model.ts` contains fictional data, derived values and storage
validation; `src/App.tsx` contains the small application's workflows;
`src/styles.css` contains the responsive visual identity. No external fonts,
images, analytics or runtime service integrations are required.
