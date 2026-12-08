# Workbench

A personal collection of small developer tools. Everything runs in the browser; nothing is sent to a server.

**Tools:** JSON formatter, Base64, URL encoder, JWT decoder, hash generator, UUID generator (v4/v7), password generator, QR code (text and Wi-Fi), timestamp converter, color converter with contrast check, regex tester, text diff, case converter, word counter.

**Extras:** `Ctrl/⌘ K` or `/` opens search, dark mode, pin favourites, recent tools, and each tool remembers its last input in localStorage.

## Develop

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # unit tests for the logic in src/lib
npm run build   # static site in dist/
```

## Add a tool

1. Put pure logic in `src/lib/` and a test in `src/lib/lib.test.ts`.
2. Add a component in `src/tools/`.
3. Register it in `src/tools/index.ts` (name, category, icon, keywords).

## Deploy on Vercel

Import the repo at vercel.com/new. Vercel detects Vite, runs `npm run build`, and serves `dist/`. Routing uses `#/tool` URLs, so no rewrite rules are needed. Every push to `main` redeploys.
