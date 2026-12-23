# UNK'S virtual flagship (`site/`)

Next.js 15 + React 19, Supabase, Stripe. Built from the master brief and the build plan
("UNK'S Virtual Flagship Build Plan"). This branch delivers **Milestone 0 and the Milestone 1 prototype**.

## What is here

| Area | Status |
| --- | --- |
| The house: Arrival, Welcome Hall, Eat, Play, Heal, Building UNK'S | Working. Redesigned layered room art (back, mid, front) with parallax, clickable objects, "Show what's here", room transitions, deep links (`?item=`), map, text list of every room's contents |
| Navigation | Desktop header (Eat. Play. Heal., Shop, Explore, search, account, bag), mobile bottom nav, full menu, building map |
| The Market | Market, collection page, 5 product pages (3 products, 2 bundles), structured data |
| 3D product views | Real-time Three.js models of the coffee tin, tea tin and apron (bundles show all pieces). On every product page, in room drawers, and via "View in 3D" on Market tiles. Drag or arrow keys to turn; Three.js loads only when a 3D view opens |
| Bag | Shared across every room and page, saved in the browser |
| Checkout | Stripe Checkout route. Server re-checks prices and availability. Needs `STRIPE_SECRET_KEY` |
| Midnight at Unkle's | Private invite links, RSVP with plus-one and dietary notes, capacity limit with waitlist, address released only after an accepted RSVP, admin list and CSV export |
| `/preview` | QR landing page for the NYE gift set, with Guest List signup |
| The Guest List | Signup with interests and explicit consent; product waitlists |
| Catering | Inquiry form with all 12 fields from the brief |
| Email | Brevo (`lib/email.ts`, wording and layout in `lib/emailTemplates.ts`): Guest List welcome, waitlist, inquiry and RSVP confirmations, a notice to the house, signed unsubscribe links. Consenting guests are added to the Brevo list. Off until `BREVO_API_KEY` and `EMAIL_FROM` are set |
| Analytics | Event tracking with Explore vs Shop mode, sent only after consent |
| Database | `supabase/migrations/…_flagship_core.sql`: full schema, inventory ledger, revenue views, row-level security on every table, Morning Ritual seed, 2027 targets |

Not yet built (later milestones): customer sign-in, admin for products, rooms and inquiries, journal,
public ticketing, inventory reservation at checkout, Square import.

## Rules that are already enforced

- Products stay **Coming soon** (waitlist only) until Kenneth confirms specs, prices and stock.
  `NEXT_PUBLIC_DEMO_COMMERCE=true` is for the prototype only.
- Product specs are never invented: unknown values show "To be confirmed".
- RSVP never signs anyone up for marketing; consent is its own box.
- No health data is collected. HealthLink360 is an outbound link.
- The redesign handoff lives in `design/` (tokens, room hotspot positions, reference stylesheet). Room art is in `public/rooms`,
  product renders in `public/products`, the brush-script logo in `public/brand`. To change a room, replace its three layers
  and update its hotspot positions in `lib/scenes.ts`.

## The single-file HTML prototype

`prototype/dist/unks-flagship-prototype.html` is the whole site in one file (same components,
routed in the browser, forms answered in the page, no server needed). Open it in any browser.
Rebuild it after changes with `node prototype/build.mjs`.

## Run it locally

```bash
cd site
cp .env.example .env.local   # fill in what you have
npm install
npm run dev                  # http://localhost:3000
```

Without Supabase, form submissions are saved to `site/.data/*.jsonl` so every flow can be tested.
Prototype invite link: `http://localhost:3000/invite/preview-guest`.

## Go live for Midnight at Unkle's (checklist)

1. Create a Supabase project. In its SQL editor, run the files in `supabase/migrations/` in order.
2. Create a Vercel project from this repo with **Root Directory = `site`**, branch `flagship-v1`.
3. In Vercel, add the environment variables from `.env.example`:
   `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NYE_ADDRESS`, `NYE_TIME`, `ADMIN_USER`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_SITE_URL`.
   Leave `NEXT_PUBLIC_DEMO_COMMERCE=false`.
4. Make a `guests.csv` (`name,email,plus_one`) and run
   `SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… npm run invites -- guests.csv`. It prints one private link per guest.
5. Send each guest their link. Watch replies at `/admin/rsvps` and export the CSV for the door.
6. Point the QR code in "A Little Something from Unkle" at `/preview`.

Use the Vercel preview URL for the event, or connect a subdomain. **Do not move unksbytru.com** until Kenneth
has approved the cutover and the current site's data has been checked (see `docs/AUDIT.md`).
