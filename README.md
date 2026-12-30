# NadiBuddy

A private little web app for organising one bachelor party: shopping, shared expenses, gear and rides. Hebrew, right-to-left, designed for phones.

Built with Vite, React, TypeScript, Tailwind, GSAP and Supabase, and hosted on GitHub Pages. The site shows nothing about the party without an invite link.

## Run it

```bash
npm install
cp .env.example .env.local   # fill in the project URL and publishable key
npm run dev
npm test
```

## Set up the backend

1. Create a Supabase project and turn on anonymous sign-ins under Authentication > Sign In / Providers.
2. Run the files in `supabase/migrations` in order, then `supabase/seed.sql`. The seed is safe to run twice.
3. Store your own random access codes in the private schema. Never commit them.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` as GitHub Actions **variables**.

Every push to `main` tests, builds and deploys.

## If the site stops loading data

Supabase pauses free projects after about a week with little activity. A scheduled workflow queries the database every day to prevent this.

- **Project paused:** open it in the Supabase dashboard and choose **Restore project**. Data is kept.
- **Workflow disabled:** GitHub can switch off schedules in public repos after 60 days without activity. Open Actions > Keep database awake > **Enable workflow**.
