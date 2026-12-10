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
- **Ask WydadHub:** ask a question in English, French or Arabic ("who was the coach in 2017?") and get a short answer built only from the site's data, with numbered links to the pages it came from. See [how it works](#ask-wydadhub-how-it-works).
- **Instant search:** `Ctrl K` (or `/`) opens a command palette with fuzzy search over players, seasons, trophies, coaches and pages. Fully keyboard-navigable.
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
- **Static generation.** All 130 pages are pre-rendered at build time, so the site is fast and free to host. A data refresh is just a new build.
- **Data changes go through pull requests.** The weekly ETL never pushes to `main`. It opens a PR with a summary of what changed (`+2 players, ~1 season`), so a person reviews every update.
- **The pipeline refuses to make things worse.** Rows are validated with strict Pydantic models, and if a scrape comes back with suspiciously few rows (say Wikipedia changed its layout), the run fails and the existing data stays.
- **No invented numbers.** Every fact on the site traces back to a source listed on the about page. Player career stats aren't shown yet because I haven't found a source I trust for them.

## Ask WydadHub: how it works

It's retrieval-augmented generation kept small and strict, running on Google's free Gemini tier.

1. **Corpus.** `src/lib/ask/corpus.ts` turns the data into about 230 short passages written as sentences, each tied to the page that shows it. Totals and lists ("22 league titles: 1947–48, …") are computed in code, so the model copies counts instead of doing arithmetic.
2. **Retrieval.** A BM25 ranker (`src/lib/ask/retrieve.ts`, no vector DB, no extra service) picks the best passages within a size budget, plus two summary passages that answer the most common questions. A small synonym map links French and Arabic words to the English data.
3. **Generation.** The model sees only the numbered passages and must cite them like `[2]`, or reply `NOT_IN_DATA`.
4. **Checks.** An answer is thrown away (and the user sees "that isn't in our data yet") if it cites nothing, or if it contains a number that appears in none of the passages. That stops a stat slipping in from the model's memory.
5. **Fallback.** With no `GEMINI_API_KEY`, or if the free quota runs out, `/ask` shows the best-matching pages instead. Answers are cached per instance, and each visitor is limited to 8 questions a minute.

To turn it on, create a free key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey) and set it as `GEMINI_API_KEY` (in `.env` locally, or in Vercel project settings).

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
src/app/            routes: /, /trophies, /seasons/[slug], /players/[slug], /coaches, /records, /about
src/components/     UI: command palette, charts, player cards
src/lib/            types, repository implementations, pure stats functions (+ tests)
prisma/             schema, migrations, seed script
data/               the dataset (ETL output, committed)
etl/                Python pipeline + fixture-based tests
.github/workflows/  CI and the weekly data refresh
```

## Roadmap

- Match results and head-to-head pages (Casablanca derby against Raja)
- Player career stats and top scorers by season, once a reliable source is wired in
- Natural-language search ("who coached us in the 2017 Champions League?") on a free model, falling back to the existing fuzzy search
- French and Arabic versions

## Data and disclaimer

Data comes from Wikipedia ([club article](https://en.wikipedia.org/wiki/Wydad_AC), [list of seasons](https://en.wikipedia.org/wiki/List_of_Wydad_AC_seasons)) and the club's [honours page](https://www.wydadac.ma/en/honors-and-trophies). WydadHub is an unofficial fan project and isn't affiliated with Wydad Athletic Club. It doesn't use the club crest or any copyrighted photos.

Code is MIT licensed.
