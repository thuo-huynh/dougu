# Workbench

A personal collection of small developer tools. Everything runs in the browser; nothing is sent to a server.

**31 tools**

- **Format:** JSON formatter, JSON ↔ YAML ↔ CSV, JSON → TypeScript, SQL formatter, Markdown preview
- **Encode:** Base64, URL encoder, JWT decoder, hash generator, string escape, image → Base64
- **Generate:** UUID (v4/v7), password, QR code, lorem ipsum and fake data
- **Text:** regex tester, text diff, case converter, word counter, line tools
- **Web:** timestamp, color, query string editor, cURL → fetch/axios, user-agent parser, HTTP status codes
- **System:** cron parser, CIDR calculator, chmod calculator
- **Numbers:** number base converter, byte converter

Heavier libraries (`yaml`, `sql-formatter`, `marked`, `qrcode`, `diff`) load only when their tool is opened, so the home page stays light.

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

## Desktop app (Windows)

The same UI in a Tauri 2 window, with a tray icon, `Ctrl+Alt+Space` to bring it up with search open, close-to-tray, and file hashing done by the Rust Core straight from disk. Design: [docs/desktop-design.md](docs/desktop-design.md).

```bash
npm run desktop:dev     # needs Rust and the Tauri prerequisites (WebView2 on Windows)
npm run desktop:build   # installer in target/release/bundle/nsis
```

CI builds the installer on every pull request and attaches it to the run as `workbench-windows-installer`.

To release, set the version in `src-tauri/tauri.conf.json`, merge, and push a matching tag (`git tag v0.2.0 && git push origin v0.2.0`). The Release workflow builds the installer and publishes it as a GitHub Release.

## Rust Core

`crates/core` does the heavy work (hashing now, encryption next). The Web app uses it as WASM from `src/core/pkg`, which is committed so Vercel needs no Rust. After changing the Core, rebuild it:

```bash
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.130
npm run build:core
cargo test -p workbench-core
```
