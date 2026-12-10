<div align="center">

# WydadHub

**The Wydad Casablanca knowledge base.** Trophies, every league season since 1956, the current squad, club legends, coaches and records, in one fast and searchable site.

[![CI](https://github.com/ismailsardi/WydadHub/actions/workflows/ci.yml/badge.svg)](https://github.com/ismailsardi/WydadHub/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Prisma-336791?logo=postgresql&logoColor=white)
![Python](https://img.shields.io/badge/ETL-Python-3776ab?logo=python&logoColor=white)

<img src="docs/screenshots/home.png" alt="WydadHub home page" width="900" />

</div>

## Why I built it

Wydad is one of the most decorated clubs in Africa, but its history is scattered across Wikipedia pages, fan forums and old articles. I wanted one place where you can answer "how many leagues have we won?" or "who was coaching in 2017?" in a couple of seconds, and I wanted to build it the way I'd build a real product: a typed data model, an ETL pipeline that keeps the data fresh, tests, CI, and a UI that feels good on a phone.

## Features

- **Trophy room:** all 59 titles since the club was founded in 1937, across 15 competitions, all counted the same way. Shown as a trophy room with an original icon for each cup, plus a titles-per-decade chart.
- **Seasons:** league finish for all 69 seasons since 1956–57, as an interactive line chart and a decade-by-decade heat grid. Each season has its own page with trophies won and the coach in charge.
- **Squad & legends:** the numbered first team grouped by position, filterable by position, name or shirt number, plus a page per player.
- **Coaches:** every head coach since 1939 on a shared timeline, with derived stats like most spells in charge.
- **Records:** club records for seasons, results and players.
- **Did you know?:** 30 facts about the club, each linked to its source. A rotating card on the home page and a full page at `/facts`.
- **Instant search:** `Ctrl K` (or `/`) opens a command palette with fuzzy search over players, seasons, trophies, coaches and pages. Fully keyboard-navigable.
- **English, French and Arabic:** every page in all three languages, with a proper right-to-left layout and an Arabic typeface for Arabic. English stays at `/`, the others live under `/fr` and `/ar`, and a switcher in the header remembers your choice.
- **Shareable cards:** each fact and each trophy has its own page and a generated Open Graph image, so a link pasted into WhatsApp or X shows a branded card in the reader's language.
- **Built for phones first,** with accessible charts (tooltips, plus a table view), skip links, focus rings and reduced-motion support.

| Search | Seasons | Mobile |
| --- | --- | --- |
| <img src="docs/screenshots/search.png" width="320" /> | <img src="docs/screenshots/seasons.png" width="320" /> | <img src="docs/screenshots/mobile.png" width="160" /> |

## Architecture

```
                  weekly GitHub Action
                          │
 Wikipedia API ──► Python ETL ──► data/*.json ──► PR for review ──► main
                  (parse, validate,                 │
                   merge)                           ├──► prisma/seed.ts ──► PostgreSQL ─┐
                                                    │                                   ├──► Repository ──► Next.js (static pages)
                                                    └───────────────────────────────────┘
                                                          (no DATABASE_URL: read JSON directly)
```

A few decisions worth explaining:

- **Repository pattern for data access.** Every page reads through one `Repository` interface (`src/lib/types.ts`). With `DATABASE_URL` set it uses Prisma and Postgres; without it, it reads the committed JSON. Contributors can run the site with zero setup, and CI builds both paths.
- **Static generation.** All 525 pages and share images (three languages) are pre-rendered at build time, so the site is fast and free to host. A data refresh is just a new build.
- **Translations live next to the data.** UI copy is in typed dictionaries (`src/i18n/messages`), and data text (trophy names, facts, legend bios) in `data/i18n/<locale>.json`, keyed by slug. Missing entries fall back to English, so new data from the weekly ETL appears straight away, and a test checks that every translation key still points at real data.
- **Arabic share cards without a browser.** The image renderer can't shape or order Arabic text, so `src/lib/og/arabic.ts` does it: letters become Unicode presentation forms, words are put in visual order and laid out right to left.
- **Data changes go through pull requests.** The weekly ETL never pushes to `main`. It opens a PR with a summary of what changed (`+2 players, ~1 season`), so a person reviews every update.
- **The pipeline refuses to make things worse.** Rows are validated with strict Pydantic models, and if a scrape comes back with suspiciously few rows (say Wikipedia changed its layout), the run fails and the existing data stays.
- **No invented numbers.** Every fact on the site traces back to a source listed on the about page. Player career stats aren't shown yet because I haven't found a source I trust for them.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | Next.js 16 (App Router, React Server Components), TypeScript, Tailwind CSS 4, Fuse.js |
| Data | PostgreSQL, Prisma 7 (driver adapter), JSON snapshots in `/data` |
| ETL | Python 3.12, `requests`, `mwparserfromhell`, Pydantic |
| Quality | Vitest, pytest, ESLint, Ruff, GitHub Actions |
| Hosting | Vercel (Hobby) + Neon or Supabase free tier. Total cost: 0 |

## Running it locally

```bash
git clone https://github.com/ismailsardi/WydadHub.git
cd WydadHub
npm install
npm run dev            # http://localhost:3000, served from /data
```

With Postgres:

```bash
docker compose up -d
cp .env.example .env
npm run db:migrate && npm run db:seed
npm run dev
```

ETL (see [`etl/README.md`](etl/README.md)):

```bash
cd etl && pip install -e ".[dev]"
python -m wydadhub_etl refresh --dry-run
```

Checks: `npm run lint && npm run typecheck && npm test`, and `pytest` in `etl/`.

## Deploying for free

1. Import the repo on [Vercel](https://vercel.com) (Hobby plan). It works as-is with no environment variables.
2. Optional: create a free Postgres on [Neon](https://neon.tech), set `DATABASE_URL` in Vercel, and run `npm run db:migrate && npm run db:seed` once.
3. To let the weekly data refresh open PRs, enable *Settings → Actions → General → Allow GitHub Actions to create and approve pull requests*.

## Project structure

```
src/app/[lang]/     routes, once per language: /, /trophies/[slug], /seasons/[slug], /players/[slug], /facts/[slug]...
src/proxy.ts        maps unprefixed (English) URLs onto [lang], redirects /en/* to the clean URL
src/i18n/           locale config, typed UI dictionaries (en, fr, ar), helpers
src/lib/og/         share-card renderer and the Arabic shaping helper
src/components/     UI: command palette, charts, player cards
src/lib/            types, repository implementations, pure stats functions (+ tests)
prisma/             schema, migrations, seed script
data/               the dataset (ETL output, committed); data/i18n/ holds its French and Arabic text
etl/                Python pipeline + fixture-based tests
.github/workflows/  CI and the weekly data refresh
```

## Adding a page in every language

1. Create the route under `src/app/[lang]/`, for example `src/app/[lang]/derby/page.tsx`. It's served at `/derby`, `/fr/derby` and `/ar/derby` with no extra routing.
2. Read the locale from the params and use its copy and link helper:

   ```tsx
   type Props = { params: Promise<{ lang: string }> };

   export async function generateMetadata({ params }: Props) {
     const { locale, t } = await getI18n(params);
     return pageMetadata(locale, "/derby", t.derby.metaTitle, t.derby.metaDescription);
   }

   export default async function DerbyPage({ params }: Props) {
     const { locale, t, href } = await getI18n(params);
     const repo = await getRepository(locale); // translated data, English fallback
     return <Link href={href("/trophies")}>{t.nav.trophies}</Link>;
   }
   ```

3. Add the page's strings to `src/i18n/messages/en.ts`. TypeScript then flags the missing keys in `fr.ts` and `ar.ts`.
4. Client components get the same helpers from `useLocale()`.
5. For RTL, use logical classes (`ms-*`, `ps-*`, `start-*`, `text-start`) instead of left/right, add `flip-rtl` to arrows, and wrap season labels or scores shown on their own in `<bdi dir="ltr">`.

## Roadmap

- Match results and head-to-head pages (Casablanca derby against Raja)
- Player career stats and top scorers by season, once a reliable source is wired in
- Natural-language search ("who coached us in the 2017 Champions League?") on a free model, falling back to the existing fuzzy search

## Data and disclaimer

Data comes from Wikipedia ([club article](https://en.wikipedia.org/wiki/Wydad_AC), [list of seasons](https://en.wikipedia.org/wiki/List_of_Wydad_AC_seasons)) and the club's [honours page](https://www.wydadac.ma/en/honors-and-trophies). WydadHub is an unofficial fan project and isn't affiliated with Wydad Athletic Club. It doesn't use the club crest or any copyrighted photos.

Code is MIT licensed.
