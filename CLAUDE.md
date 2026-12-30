# NadiBuddy

Private Hebrew (RTL) web app where friends organise a bachelor party. Mostly opened on phones from a WhatsApp link.

## Stack
Vite, React, TypeScript (strict), Tailwind 4, GSAP, Supabase (Postgres, Realtime, anonymous sign-in), GitHub Pages with hash routing. Three.js only in the lazy `src/crown3d` chunk.

## Commands
- `npm run dev` / `npm run build` / `npm run typecheck` / `npm test`
- Every push to `main` deploys.

## Folders
- `src/app` router, shell, navigation, session gate
- `src/ui` shared primitives and motion hooks. `src/art` original SVG artwork
- `src/data` Supabase client, store, one actions file per feature
- `src/lib` pure tested logic (`money.ts`, `names.ts`, `format.ts`)
- `src/features/<name>` one folder per page
- `supabase/migrations` all SQL, `supabase/seed.sql`, `supabase/tests`

## Rules that are not negotiable
- The groom's name is written exactly `נדב NadiBuddy`. He is not a member and never appears in expense splits. He does take a passenger seat in a car.
- All organisers look equal. Roles must never be visible, hinted at or labelled in the UI, API responses, docs or this repo.
- Never commit: invite or other access codes, party location, phone numbers, photos, secret/service-role keys, personal details. Only the project URL and publishable key reach the client.
- Row-level security on every table. `security definer` functions set an empty `search_path`, check the caller and revoke default execute.
- Money is integer agorot. All maths lives in `src/lib/money.ts`; shares always sum to the amount.
- Seat rules (driver + 4, groom takes a seat, one car per person, one crown) are enforced in the database, never only in the UI.
- Never render user text as HTML.

## Design: "The King's Deck"
- Everything is a card. Cream is for cards only, on a dark warm night. Fonts: Karantina (posters), Rubik (text).
- Original SVG only. No emoji as main illustration, glassmorphism, or grids of identical rounded cards.
- Logical CSS properties; wrap names and amounts in `<bdi>`; touch targets at least 44 px.
- Animate only `transform` and `opacity`; motion never blocks input; honour `prefers-reduced-motion`.
- Copy is natural spoken Hebrew, funny, gender-neutral where possible. Code, comments and commits are in English.
