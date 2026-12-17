# Milestone 0 Audit

Date: December 17, 2026
Branch: `flagship-v1`

## What exists today

| Item | Finding | Decision |
| --- | --- | --- |
| GitHub repo `HealthLink360ai/Unks` | One file: `unks_pos_v6 (1).html`, uploaded May 2026 | Keep untouched |
| `unks_pos_v6 (1).html` | "UNK'S Market POS": a single-page point-of-sale for farmer's market pop-ups. Orders and an order counter are stored in the browser (`localStorage`). Card payments hand off to Square. Fonts: Playfair Display and DM Sans. Own green and gold palette. | Retain as the pop-up tool. Not part of the website. Its Square sales are not connected to any database, so they will not appear in the new admin dashboard until a Square import is built. |
| Website source code | Not in this repo. The earlier React + Supabase handoff file is not in GitHub. | New build in `site/` |
| Supabase project | No credentials or schema in the repo | Schema written in `site/supabase/migrations`. Needs the project URL and keys. |
| Founding Member records | Not found in the repo | **Must be located before launch.** Ask where the $250 founding memberships were sold and recorded (Stripe, Square, a spreadsheet). |
| Stripe | Not configured anywhere in the repo | Checkout route built; needs test keys |
| Live site unksbytru.com | Could not be fetched from the build environment | Kenneth to share what is live now (platform, pages, any forms collecting data) so nothing is lost at cutover |

## What works

- The POS page works on its own for in-person sales.

## What is missing against the master brief

Everything in the brief is new work: immersive rooms, Market, product pages, bag and checkout, Guest List, RSVP, editorial, inquiries, admin, analytics.

## Risks found

1. Founding Member data location is unknown. Highest priority to confirm.
2. Pop-up sales (Square) and web sales (Stripe) will live in two systems. Revenue reporting needs a Square import later.
3. No building photos, floor plans or logo files in the repo yet. Rooms use clearly labeled provisional illustrations until they arrive.
