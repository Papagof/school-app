# School App — Phase 1 + Phase 2

Primary school management app (Next.js + Supabase). See [MANUAL.md](MANUAL.md) / [CLAUDE.md](CLAUDE.md) for the full product spec, and `C:\Users\Papagof\.claude\plans\plan-with-claude-md-file-composed-lecun.md` for the Phase 2 build plan (Phase 1's plan is superseded there but the Phase 1 feature list below still describes what it built).

**Phase 1**: auth/RBAC for 5 roles, pupil management, classes/subjects, grading + auto-generated report cards (in-app + PDF), the parent portal, fee tracking with a stubbed payment step, attendance, and in-app messaging/announcements.

**Phase 2**: staff attendance & leave, a school calendar (merged with term dates), homework/assignments with file uploads, PTA & meeting scheduling with RSVPs, and live school bus tracking (Leaflet + OpenStreetMap map, Supabase Realtime for the live position feed, driver/attendant role, SOS alerts).

## One-time setup

1. Install dependencies (already done if you're reading this right after the build): `npm install`
2. `.env.local` already has `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` filled in for the `school-app` Supabase project.
3. **Required manual step**: paste your project's `service_role` key into `.env.local` as `SUPABASE_SERVICE_ROLE_KEY`. Find it at
   `https://supabase.com/dashboard/project/nrdxcztrabylgktqajfa/settings/api`.
   This key powers server-only admin actions (inviting staff/parent accounts) and is never sent to the browser.
4. Bootstrap the first set of test accounts (there's no public self-signup by design, so this is the only way to create the very first login):
   ```bash
   node --env-file=.env.local scripts/bootstrap-admin.mjs
   ```
   This creates a proprietress, two class teachers, a subject teacher, a bursar/admin, a parent, and a bus driver/attendant account, and links them to the seed data already in the database: 2 classes with pupils, one parent with two children in different classes (multi-child fee flow), and one pupil (Ada Okafor) assigned to a seeded bus route so the live-tracking flow is testable end to end. Credentials are printed to the console when you run it.
5. **Required manual step for live bus tracking**: disable **"Allow public access"** in this project's Realtime settings —
   `https://supabase.com/dashboard/project/nrdxcztrabylgktqajfa/settings/realtime`.
   This isn't expressible in a migration; without it, the private-channel RLS policies on `realtime.messages` (migration `0017`) aren't enforced.

## Running

```bash
npm run dev
```

## Trying the bus tracking flow

1. Sign in as `driver.bus1@schoolapp.test` (password printed by the bootstrap script), go to **My Route**, and start the morning trip.
2. Go to **Manifest**, allow location access when prompted, and mark Ada Okafor "boarded".
3. In a second browser (or incognito window), sign in as `adaeze.okafor@example.com` and open **Bus Tracking** — the map should show the bus's live position (updating as the driver's browser reports it) and the trip status timeline should reflect the pickup.
4. The SOS button on the driver's manifest page posts an alert visible to the proprietress at **Bus SOS Alerts**.

Note: live tracking is foreground-only — a phone browser stops sharing location once backgrounded or the screen locks. True background tracking would need a native app.

## Notes

- Payments are **stubbed**: the fee breakdown, family summary, and "Pay Now" flow are fully wired up, but confirming a payment just records a transaction rather than calling a real gateway.
- Report card PDFs are generated on demand at `/api/report-cards/[id]/pdf` (not cached in Storage).
- Bus ETA is a straight-line (Haversine) distance estimate against an assumed average speed (`lib/eta.ts`) — not real routing or traffic data, consistent with using free OpenStreetMap tiles instead of a paid routing API.
- PTA polls/voting, homework auto-feeding into CA scores, and scheduled reminder notifications (calendar/PTA/staff-attendance) were deliberately deferred — see the Phase 2 plan for reasoning.
- Database schema lives in `supabase/migrations/*.sql`, applied in order via the Supabase MCP tools — treat that folder as the source of truth and add new files rather than editing already-applied ones.
