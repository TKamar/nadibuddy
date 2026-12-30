<div align="center">

<img src="public/og.jpg" alt="An illustrated king on a playing card, holding barbecue tongs and a skewer" width="840">

# NadiBuddy

**A bachelor-party HQ, dealt from a deck of cards.**

One private place where a group of friends sorts out the shopping, the money, the gear and the rides.<br>
In Hebrew, right to left, and made for the phone in your hand.

![React](https://img.shields.io/badge/React_19-16132B?style=flat-square&logo=react&logoColor=FFC145)
![TypeScript](https://img.shields.io/badge/TypeScript-16132B?style=flat-square&logo=typescript&logoColor=FFC145)
![Vite](https://img.shields.io/badge/Vite-16132B?style=flat-square&logo=vite&logoColor=FFC145)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_4-16132B?style=flat-square&logo=tailwindcss&logoColor=FFC145)
![GSAP](https://img.shields.io/badge/GSAP-16132B?style=flat-square&logo=greensock&logoColor=FFC145)
![Three.js](https://img.shields.io/badge/Three.js-16132B?style=flat-square&logo=threedotjs&logoColor=FFC145)
![Supabase](https://img.shields.io/badge/Supabase-16132B?style=flat-square&logo=supabase&logoColor=FFC145)

</div>

> [!NOTE]
> The site is invite-only, so there is no link to it here. Everyone in the screenshots is made up.

## The idea

Planning a party in a group chat means the shopping list is 200 messages up, nobody remembers who paid for the meat, and two people bring a guitar while no one brings a cooler.

NadiBuddy turns all of that into a card table. The groom is the king, every friend is a card, and each page is a different way to lay the cards out.

<table>
  <tr>
    <td width="33%" align="center"><img src="docs/images/home.webp" alt="Home page: the king card wearing a 3D gold crown, with the countdown starting below"><br><b>Home</b></td>
    <td width="33%" align="center"><img src="docs/images/shopping.webp" alt="Shopping page: paper receipts with checkboxes, claimed items and red 'bought' stamps"><br><b>Shopping</b></td>
    <td width="33%" align="center"><img src="docs/images/expenses.webp" alt="Expenses page: a large balance in green and a wooden plank for each friend who owes money"><br><b>Expenses</b></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/images/gear.webp" alt="Gear page: a green felt table with cards waiting for a volunteer, and a hand of cards below"><br><b>Gear</b></td>
    <td align="center"><img src="docs/images/rides.webp" alt="Rides page: a car on a winding night road with friends in the seats and the groom wearing his crown"><br><b>Rides</b></td>
    <td align="center"><img src="docs/images/join.webp" alt="Animation: writing a name on a face-down card, choosing a four-digit code, and the card flipping over"><br><b>Joining</b></td>
  </tr>
</table>

## What it does

### 🃏 Join in seconds
Open the invite, write your name on a face-down card, choose a four-digit code, and it flips over: you're in the deck. The phone remembers you, and the code opens the same card on another device. Add a photo and your card colour becomes its frame.

### 🍢 Shopping
- The whole list, sorted into receipts by category, with a skewer that fills up as things get bought.
- "I'm on it" claims an item, so two people don't buy the same hummus.
- A shopping mode with big rows for the supermarket. Ticks made without reception are sent when it returns.

### 🍺 Expenses
- Add what you paid and split it between everyone or only some of the group.
- One number tells you where you stand, and "for what?" explains every shekel of it.
- Mark a debt as paid back, or send a friendly WhatsApp reminder.

### 🔥 Gear
- Everyone holds a hand of cards: the things they're bringing.
- Things nobody has taken yet wait on the table until someone picks them up.
- View by person or by category, search, and mark what's already packed.

### 💍 Rides
- Open a car, take a seat, or see who still needs a lift.
- One car gets to drive the groom, and the crown comes with him.
- The designated driver drinks cola. There's a sticker for that.

Changes appear on everyone's screen as they happen.

<div align="center">
<img src="docs/images/desktop.webp" alt="The home page on a desktop screen" width="840">
<br><sub>It fits the big screen too.</sub>
</div>

## Under the hood

| | |
|---|---|
| **Money that adds up** | Amounts are whole agorot, never decimals. Shares always sum to the exact amount, and all the balances sum to zero. |
| **No double-booked seats** | Seat rules live in the database, so when two people tap the last seat together, exactly one gets it. |
| **Live, but private** | A change only broadcasts *which* table changed. Each phone then fetches what it's allowed to see. |
| **Private by default** | Row-level security on every table. Without an invite, the site shows nothing about the party. |
| **Guess-proof codes** | Five wrong tries lock a card, and each further lock lasts longer. |
| **Original artwork** | The king, faces, cars and gear are hand-built SVG. The 3D crown loads separately, so the first visit stays fast. |
| **Considerate motion** | Animations never block a tap, and they respect the reduced-motion setting. |

The database rules are tested against a real Postgres running inside the test suite, next to the tests for money, names and formatting.

<details>
<summary><b>Project layout</b></summary>

```text
src/
  app/        router, shell, navigation
  art/        original SVG artwork
  crown3d/    the 3D crown, loaded on demand
  data/       Supabase client, live store, one actions file per feature
  features/   one folder per page
  lib/        money, names and formatting, all tested
  ui/         shared building blocks and motion
supabase/
  migrations/ tables, security rules and functions
  tests/      database tests
```

</details>

## Run your own

```bash
npm install
cp .env.example .env.local   # fill in the project URL and publishable key
npm run dev
npm test
```

<details>
<summary><b>Set up the backend</b></summary>

1. Create a Supabase project and turn on anonymous sign-ins under Authentication > Sign In / Providers.
2. Run the files in `supabase/migrations` in order, then `supabase/seed.sql`. The seed is safe to run twice.
3. Store your own random access codes in the private schema. Never commit them.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` as GitHub Actions **variables**.

Every push to `main` tests, builds and deploys.

</details>

<details>
<summary><b>If the site stops loading data</b></summary>

Supabase pauses free projects after about a week with little activity. A scheduled workflow queries the database every day to prevent this.

- **Project paused:** open it in the Supabase dashboard and choose **Restore project**. Data is kept.
- **Workflow disabled:** GitHub can switch off schedules in public repos after 60 days without activity. Open Actions > Keep database awake > **Enable workflow**.

</details>

<div align="center">
<br>
<b>נדב יורד מהשוק, עולה על האש 🔥</b>
</div>
