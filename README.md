<p align="center">
  <img src="docs/brand/logo.svg" width="96" alt="Dougu logo">
</p>

<h1 align="center">Dougu <sup>道具</sup></h1>

<p align="center">
  <b>Developer tools that never leave your machine.</b><br>
  31 small tools for everyday dev work, in your browser or installed on Windows, macOS and Linux.
</p>

<p align="center">
  <a href="https://dougu-dev.vercel.app"><b>Open in the browser</b></a> ·
  <a href="https://github.com/thuo-huynh/dougu/releases/latest"><b>Download</b></a> ·
  <a href="README.vi.md">Tiếng Việt</a>
</p>

<p align="center">
  <a href="https://github.com/thuo-huynh/dougu/actions/workflows/ci.yml"><img src="https://github.com/thuo-huynh/dougu/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/thuo-huynh/dougu/releases/latest"><img src="https://img.shields.io/github/v/release/thuo-huynh/dougu?color=3ccf9a" alt="Latest release"></a>
  <a href="LICENSE.md"><img src="https://img.shields.io/badge/license-PolyForm%20Noncommercial-14201b" alt="License"></a>
</p>

![Dougu on the desktop, light and dark](docs/images/hero.png)

*Dōgu* (道具) is Japanese for the tools of a trade. Dougu is a toolbox for developers: format JSON, decode a JWT, hash a 6 GB ISO, read a cron line. Everything runs locally. Nothing you type or drop in is sent anywhere.

## Find any tool in a keystroke

Press `Ctrl K` (`⌘ K` on a Mac), type a few letters, press Enter. In the desktop app, `Ctrl+Alt+Space` brings Dougu to the front with search open, from anywhere on your computer.

![Ctrl K opens search, typing yaml finds the JSON ↔ YAML ↔ CSV tool](docs/images/palette.gif)

## A few of the tools

| | |
|---|---|
| **Hash Generator**: MD5, SHA-1/2/3, BLAKE3, CRC32 and HMAC. Files of any size, checked against a checksum. ![Hash Generator](docs/images/tool-hash.png) | **JSON ↔ YAML ↔ CSV**: convert data between formats as you type. ![JSON to YAML](docs/images/tool-convert.png) |
| **Cron Parser**: cron in plain words, with the next run times. ![Cron Parser](docs/images/tool-cron.png) | **Regex Tester**: live matches, highlights and named groups. ![Regex Tester](docs/images/tool-regex.png) |

## All 31 tools

| Group | Tools |
|---|---|
| **Format** | JSON Formatter · JSON ↔ YAML ↔ CSV · JSON → TypeScript · SQL Formatter · Markdown Preview |
| **Encode** | Base64 · URL Encoder · JWT Decoder · Hash Generator · String Escape · Image → Base64 |
| **Generate** | UUID Generator · Password Generator · QR Code · Lorem & Fake Data |
| **Web** | Timestamp Converter · Color Converter · Query String Editor · cURL → Code · User-Agent Parser · HTTP Status Codes |
| **Text** | Regex Tester · Text Diff · Case Converter · Word Counter · Line Tools |
| **System** | Cron Parser · CIDR Calculator · chmod Calculator |
| **Numbers** | Number Base Converter · Byte Converter |

Pin your favourites, jump back to recent tools, switch light or dark. Each tool remembers its last input on your machine.

## Get Dougu

| Platform | How |
|---|---|
| **Browser** | [dougu-dev.vercel.app](https://dougu-dev.vercel.app), nothing to install |
| **Windows 10/11** | `Dougu_x.y.z_x64-setup.exe` (installer) or `Dougu_x.y.z_x64-portable.exe` (no install, just run it) from [Releases](https://github.com/thuo-huynh/dougu/releases/latest) |
| **macOS 11+** (Apple Silicon and Intel) | `Dougu_x.y.z_universal.dmg` from [Releases](https://github.com/thuo-huynh/dougu/releases/latest) |
| **Linux** | `.AppImage` or `.deb` from [Releases](https://github.com/thuo-huynh/dougu/releases/latest) |

The desktop app adds a tray icon, the global shortcut, close-to-tray, and native file hashing by a Rust core that reads straight from disk.

> **macOS:** the app is not signed yet. The first time, right-click Dougu in Applications and choose **Open**, or run `xattr -dr com.apple.quarantine /Applications/Dougu.app`.
> **Windows:** SmartScreen may warn about an unknown publisher. Choose **More info → Run anyway**.

## Build from source

```bash
npm install
npm run dev            # web app at http://localhost:5173
npm test               # unit tests
npm run build          # static site in apps/web/dist
```

Desktop app (needs Rust and the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) for your OS):

```bash
npm run desktop:dev
npm run desktop:build  # installers in target/release/bundle
```

### Repository layout

```
apps/web        React + Vite UI, shared by every platform (deployed to Vercel)
apps/desktop    Tauri 2 shell: window, tray, global shortcut, native commands
crates/core     Rust core: hashing (encryption next)
crates/core-wasm  The core compiled to WebAssembly for the browser
docs/           Design notes, decisions (docs/adr), brand, README images
scripts/        build-core.sh, screenshots.mjs
```

The browser uses the Rust core as WebAssembly from `apps/web/src/core/pkg`, which is committed so Vercel needs no Rust. After changing `crates/core`:

```bash
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.130
npm run build:core
cargo test -p dougu-core
```

### Add a tool

1. Put the logic in `apps/web/src/lib/` with a test next to it.
2. Add a component in `apps/web/src/tools/`.
3. Register it in `apps/web/src/tools/index.ts` (name, group, icon, keywords).

### Update the README images

```bash
npx playwright install chromium   # once
npm run build && npm run screenshots
```

### Release

Set the same version in `package.json`, `apps/web/package.json`, `apps/desktop/package.json`, `apps/desktop/tauri.conf.json` and `Cargo.toml` (the Release workflow checks they match the tag), merge, and push a matching tag (`git tag v1.0.0 && git push origin v1.0.0`). The Release workflow builds Windows, macOS and Linux installers and publishes them as a GitHub Release.

## License

Dougu is **source-available** under the [PolyForm Noncommercial License 1.0.0](LICENSE.md). You may use, change and share it for any noncommercial purpose: personal use, study, research, hobby projects, nonprofits. Commercial use is not allowed. See [docs/adr/0002](docs/adr/0002-polyform-noncommercial-license.md) for why.
