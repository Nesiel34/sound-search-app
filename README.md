# Sound Search

**Live URL:** https://sound-search-app.vercel.app/

A small React + TypeScript app that searches [Mixcloud](https://www.mixcloud.com/developers/)
for tracks, paginates through results 6 at a time using Mixcloud's own paging
cursors, remembers your last 5 searches, and lets you "fly" a result into an
Image Container where clicking the image embeds and plays the track.

## Running locally

Requires Node 18+.

```bash
npm install
npm run dev       # starts a local dev server (Vite)
npm run test      # runs the unit tests (Vitest)
npm run build     # type-checks and produces a production build in dist/
npm run preview   # serves the production build locally
```

## Deploying

Any static host works since this is a client-side Vite app with no backend
(the browser calls the Mixcloud API directly):

- **Vercel / Netlify**: import the repo, build command `npm run build`, output
  directory `dist`. Both auto-detect Vite.
- **GitHub Pages**: run `npm run build`, then publish the `dist/` folder (e.g.
  via the `gh-pages` package or a GitHub Actions workflow), and set
  `base` in `vite.config.ts` to `/<repo-name>/` if the repo isn't served from
  the domain root.

Put the resulting live URL at the top of this file before submitting.

## Architecture

The code is split into four layers that only talk to each other through
narrow, typed interfaces, so each can change independently:

```
src/
  api/        data layer      — talks to the Sound API, returns provider-agnostic types
  storage/    persistence     — localStorage-backed stores, pure logic testable without a DOM
  state/      business logic  — a pure reducer that decides what the UI should show
  hooks/      wiring          — React hooks that connect state+storage+api to components
  components/ view layer      — presentational, receive data via props only
```

**Data layer (`api/`).** `SoundApiClient` is a one-method interface
(`search(query, cursor, signal) → SearchPage`) using only our own domain
types (`TrackResult`, `SearchPage` in `types.ts`) — never Mixcloud's raw
shape. `MixcloudApiClient` is the only file that knows Mixcloud's JSON
format or its cloudcast/pictures/paging structure. Swapping providers means
writing a new class that implements `SoundApiClient` and changing the one
line in `App.tsx` that instantiates it — no component, hook, or reducer
needs to change. Pagination uses Mixcloud's real `paging.next` /
`paging.previous` cursor URLs returned by the API, not a hand-rolled offset.

**Persistence layer (`storage/`).** `RecentSearchesStore` and `ViewModeStore`
depend on a tiny `StorageBackend` interface (`getItem`/`setItem`), not on
`window.localStorage` directly. Production code injects the real
`localStorage`; tests inject an in-memory fake. The de-duplication/ordering
rule for recent searches (`addRecentSearch`) is a plain pure function with
no I/O at all, which is what's unit tested.

**State/business logic layer (`state/`).** `searchReducer` is a pure
`(state, action) → state` function with no fetch calls, timers, or DOM
access. It owns the status machine (`idle → loading → success | empty |
error`) and the stale-response guard: every search carries an
ever-incrementing `requestId`, and the reducer only accepts a
`SEARCH_SUCCESS`/`SEARCH_ERROR` if its `requestId` matches the most recent
one in state, so a late response from an abandoned search can never
clobber newer results. This is fully covered by unit tests, including a
race where an old request resolves after a newer one has already started.

**Wiring layer (`hooks/`).** `useSoundSearch` is the only place that
actually calls `fetch` (via the injected client), debounces keystrokes
(300ms), and manages an `AbortController` — aborting the previous request
whenever a new one starts, and swallowing `AbortError` so a cancelled
request never reaches the reducer as an error. `useRecentSearches` and
`useViewMode` just adapt the storage stores to React state.

**View layer (`components/`).** Every component receives data and callbacks
via props and renders nothing it fetched itself — `ResultsList`,
`ResultItem`, `Pagination`, `ViewToggle`, `RecentSearches`, `ImageContainer`,
`StateViews` are all reusable without dragging along any notion of Mixcloud
or localStorage. `ResultItem` can be reused in either list or tile mode
purely based on a `viewMode` prop.

### The "fly to image" interaction

`ResultItem` reports the clicked element's `DOMRect` to `App`. `App` compares
it against the `ImageContainer`'s rect (obtained via `forwardRef`) and
renders a `FlyingThumbnail` — a fixed-position clone of the thumbnail that
CSS-transitions from the origin rect to the target rect and fades out on
arrival, while the real image in `ImageContainer` fades in. Clicking that
image then reveals an `<iframe>` embed (Mixcloud's official widget) and
starts playback.

### Async correctness

- Typing is debounced 300ms before firing a request.
- Every request gets a fresh `AbortController`; starting a new request
  aborts whatever was still in flight, and `Next`/`Previous` route through
  the same `runSearch` function, so rapid clicking behaves the same way.
- The reducer's `requestId` check is the second line of defense: even if an
  aborted request's `.catch` were somehow skipped, a stale success/error
  can't overwrite the current state because its id no longer matches.

## Testing

`src/storage/recentSearches.test.ts` and `src/state/searchReducer.test.ts`
cover the two pure-logic modules described above, including the dedup/move-
to-top rule, corrupted-storage recovery, and the stale-response race.

## Known trade-offs / what I'd do with more time

- The Mixcloud search API doesn't expose per-track duration/genre metadata
  cleanly, so the result card is intentionally minimal (title + author +
  image).
- Recent searches are recorded on explicit submit / recent-item click, not
  on every debounced keystroke, so partial/abandoned queries don't pollute
  the history.
- Bonus items covered: list/tile toggle (persisted), keyboard navigation on
  result items (`role="button"`, `tabIndex`, Enter/Space), ARIA labelling on
  the results list, pagination, and view toggle, and a small dark-theme
  visual design.
