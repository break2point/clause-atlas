# Clause Atlas

**Find the risky parts of long contracts fast, by zooming in from a whole portfolio to a single clause.**

[Live demo](https://<your-username>.github.io/<your-repo-name>/) · [Try a deep link](https://<your-username>.github.io/<your-repo-name>/c/c443?flag=c443-f005)

---

## The problem

Commercial contracts often run past 100 pages. The people who need to know what is in them (procurement, finance, sales) are usually not lawyers, and they do not have time to read every page. They need to see quickly _where_ the risk is, then drill into _what_ it says.

Clause Atlas borrows an idea from map software: **semantic zoom**. At a distance you see clusters; as you zoom in, the detail appears.

| Zoom level    | What you see                                                                           |
| ------------- | -------------------------------------------------------------------------------------- |
| **Portfolio** | Every contract as a tile, shaded by risk score, filterable by clause type              |
| **Contract**  | The full text with highlighted clauses, plus a minimap showing where the flags cluster |
| **Clause**    | The selected clause, a plain-English explanation, and accept / dismiss                 |

## Try it

- Pick a contract from the portfolio (the highest-risk ones are first).
- Click the minimap strip to jump to a cluster of flags, or click any highlight.
- Keyboard: **n** next flag · **p** previous · **Esc** close the panel.
- Every view has its own URL, so you can share a link to a specific clause.

## Key decisions

**Preprocess at build time, not in the browser.** A script (`scripts/prepare-data.ts`) splits each contract into paragraphs, maps every annotation to the paragraphs it covers, and pre-cuts the text into highlight segments, including overlapping and cross-paragraph clauses. The browser never computes text ranges while you scroll. The original text is never altered, so the dataset's character offsets stay valid.

**Load data per zoom level.** The portfolio loads one small index file. A contract's full text loads only when you open it, and hovering a tile prefetches it so the click feels instant.

**URL for location, store for UI state.** The contract and selected clause live in the URL, so deep links, refresh and the back button all work. Filters and review decisions live in a small Zustand store. Selecting clauses replaces the history entry instead of adding one, so Back takes you to the portfolio.

**Virtualise the contract text.** Only the paragraphs on screen (plus a few either side) are rendered, using TanStack Virtual against the window scroll, so the sticky side panel and native scrolling still work. Row heights are estimated from character count, then measured.

**Minimap binned by text length.** The document is split into 100 bins by character count, not paragraph count, so the strip lines up with the scrollbar. Colour shows the most common clause type in a bin, and intensity shows how many flags it holds.

**Accessibility built in, not added afterwards.**

- Colour is never the only signal: risk scores are printed, and each clause type has its own underline style.
- Keyboard shortcuts move focus to the highlighted clause, and a live region announces "Flag 3 of 13: Exclusivity".
- Focus moves to the contract title when a page opens.
- The minimap is deliberately hidden from assistive technology; next / previous and the clause panel are its accessible equivalent.
- Tested with keyboard only and with Windows Narrator.

## Performance

Measured on a production build in Chrome, 4× CPU slowdown, 10-second automated scroll from top to bottom.

| Contract                            | Version        | DOM elements | Paragraphs rendered | Long tasks | FPS |
| ----------------------------------- | -------------- | ------------ | ------------------- | ---------- | --- |
| Co-Branding Agreement (31 pages)    | All paragraphs | 986          | 465                 | 0          | 60  |
| Co-Branding Agreement (31 pages)    | Virtualised    | 74           | 17                  | 0          | 60  |
| Collaboration Agreement (112 pages) | All paragraphs |              | ~2,012              |            |     |
| Collaboration Agreement (112 pages) | Virtualised    |              |                     |            |     |

You can compare the two yourself: add `?naive=1` to any contract URL to render every paragraph.

## Testing and CI

Playwright end-to-end tests run against a production build on every push and pull request:

1. **Zoom path:** portfolio → contract → first clause.
2. **Keyboard:** `n` moves through flags, focuses the highlight and announces it; `Esc` closes.
3. **Deep link:** a URL pointing at a clause on paragraph 664 of 1,605 scrolls straight to it.

Tests find elements by role and accessible name, so they also act as a basic accessibility check. GitHub Actions deploys to GitHub Pages only when the tests pass.

## How it was built

I built this over a few days to get a feel for the contract-review domain, working with Claude (Anthropic's AI assistant) as a pair programmer.

- **Idea and plan:** I chose the idea (semantic zoom, borrowed from location-intelligence software I worked on previously) and used Claude to turn it into a milestone plan, with one commit per milestone.
- **Data:** Claude inspected the raw CUAD file and wrote the preprocessing script, which I reviewed and ran. It was verified by rebuilding every highlight from the output and comparing it with the source text (510 flags, 0 mismatches). Inspecting the data first brought out the awkward cases, overlapping clauses and clauses that cross paragraph breaks, before any UI existed.
- **The app:** I started from my own Vite template (React, TypeScript, Tailwind, wouter, Zustand) and worked through the milestones one step at a time. Claude proposed the code for each step; I integrated it, ran it, checked it against that step's acceptance checks and committed. When something broke I debugged it with Claude, for example a route switch that rendered nothing, and a layout bug caused by a nested side panel.
- **Measure before optimising:** I built a deliberately naive renderer first, profiled it, then virtualised and measured again. The naive version stays in (`?naive=1`) so anyone can repeat the comparison.
- **What I'd do differently:** run independent pieces, such as the minimap and the Playwright tests, as parallel agent tasks in separate git worktrees with strict file boundaries, instead of working through everything in sequence.

## Known limitations and trade-offs

- **Ctrl+F can't find off-screen text,** because virtualised paragraphs aren't in the page. An in-app search over the data would fix this.
- **On narrow screens the side panel drops below the contract.** It needs a mobile layout (e.g. a bottom sheet).
- **Review decisions are in memory** and reset on reload. Zustand's `persist` middleware would keep them.
- **Long paragraphs can make the scrollbar shift slightly** while their real height is measured.
- **The flags are lawyer annotations from a public dataset, not AI output.** A real product would show model confidence and let users correct it.

## What I'd do next

- A renewal-deadline timeline, so notice periods to cancel auto-renewal are never missed.
- In-app search across the contract text.
- Model output with confidence scores, and UI to explain and override them.
- Shareable filtered portfolio views (filters in the URL).

## Run it locally

```bash
npm install
npm run dev               # http://localhost:5173
npx playwright test       # end-to-end tests
```

To regenerate the data, download `CUAD_v1.json` into `data-raw/` and run:

```bash
npx tsx scripts/prepare-data.ts
```

**Stack:** React 19, TypeScript, Vite, Tailwind CSS, wouter, Zustand, TanStack Virtual, Playwright, GitHub Actions.

## Data and attribution

Contract data: **CUAD v1** (Contract Understanding Atticus Dataset) by [The Atticus Project](https://www.atticusprojectai.org/cuad), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). 40 of its 510 commercial contracts are included, with annotations for eight clause types. The plain-English explanations are my own.

This is a portfolio project. Nothing here is legal advice.
