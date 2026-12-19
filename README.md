# living-memory-site

[Viibe](https://viibe.to/living-memory/) introduces the journal, offline copies and online Capsule storage. The [Launcher](https://living-memory.app/) owns the web app, pricing, About, ChatGPT and Desktop guides and current announcements.

The Viibe Worker also serves the existing World subscription page, OAuth consent and login paths, archived releases and machine-readable resources. The WebMCP room creator and installer UI have been retired. See components/rooftop/README.md for the time-aware skyline and Blocky.

## Provenance

This site was extracted on 2026-08-27 from a private monorepo where it had
been developed since 2026-08-12, so its git history starts fresh here. The
backend (the MCP server the site talks to) remains private; this repository
is the complete source of the public website.

**WebMCP integration** (`create_free_room` and everything referencing
`document.modelContext`) was created during the WebMCP Challenge
hackathon period (2026-08-25 → 2026-09-03). Everything else — the landing
page, the installer guide, the room-minting UI — predates the hackathon.

## Stack

- [Vinext](https://github.com/cloudflare/vinext) (Next.js-compatible, deployed as a Cloudflare Worker)
- React 19, Tailwind 4
- Node.js `>=22.13.0`

## Commands

```bash
npm install
npm run dev     # local dev server
npm test        # boundary checks + unit tests + production build
npm run lint
```

## Project boundary

- Presentation code lives under `app/`, `components/`, `lib/`, `content/`.
- The site owns no persistence and no sign-in of its own; rooms and memory
  live behind the Living Memory MCP API.
- `npm run build` produces the Worker output; deploys go out with Wrangler.

## License

[MIT](./LICENSE)
