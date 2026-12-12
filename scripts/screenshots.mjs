// Regenerates the README images in docs/images from the real web build.
// The Desktop app is the same UI, so a fake Tauri bridge is enough to show
// its title bar and native file hashing.
//
//   npm run build && npm run screenshots
//
// Needs Playwright's Chromium (`npx playwright install chromium`) or set
// CHROME_PATH to a Chrome/Chromium binary.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import gifenc from 'gifenc';
import pngjs from 'pngjs';

const { GIFEncoder, quantize, applyPalette } = gifenc;
const { PNG } = pngjs;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'docs/images');
const PORT = 4179;
const URL = `http://localhost:${PORT}/`;
fs.mkdirSync(out, { recursive: true });

if (!fs.existsSync(path.join(root, 'apps/web/dist/index.html'))) {
  console.error('apps/web/dist is missing: run `npm run build` first.');
  process.exit(1);
}

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], {
  cwd: path.join(root, 'apps/web'),
  stdio: 'ignore',
});
const stop = () => server.kill();
process.on('exit', stop);
await waitFor(URL);

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const errors = [];

const ISO = 'ubuntu-26.04-desktop-amd64.iso';
const SHA256 = 'e3a9f1c2d4b5a6978f0e1d2c3b4a5968778695a4b3c2d1e0f9e8d7c6b5a49382';

/** A page that looks like the Desktop app (or the Web app with desktop: false). */
async function open({ dark = false, mac = false, desktop = true, hash = '#/', width = 1280, height = 800, scale = 2 }) {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: dark ? 'dark' : 'light', deviceScaleFactor: scale });
  await ctx.addInitScript(
    ({ mac, desktop, iso, sha256 }) => {
      localStorage.setItem('wb:recent', JSON.stringify(['hash', 'convert', 'cron']));
      localStorage.setItem('wb:pins', JSON.stringify(['json', 'hash', 'regex']));
      if (mac) Object.defineProperty(navigator, 'platform', { get: () => 'MacIntel' });
      if (!desktop) return;
      let n = 1;
      window.__TAURI_INTERNALS__ = {
        metadata: { currentWindow: { label: 'main' }, currentWebview: { label: 'main', windowLabel: 'main' } },
        transformCallback: () => n++,
        unregisterCallback: () => {},
        invoke: async (cmd, args) => {
          if (cmd === 'desktop_info') return { mica: false };
          if (cmd.endsWith('is_maximized')) return false;
          if (cmd === 'plugin:dialog|open') return [`/home/me/Downloads/${iso}`];
          if (cmd === 'file_info') return { path: args.path, name: iso, size: 6123456512 };
          if (cmd === 'hash_file') {
            await new Promise((r) => setTimeout(r, 200));
            return {
              md5: '7b4b9ac9c51c5f9e2e2f3f3a65b1d6a2',
              sha1: '0c1f6e5b0e2b7f8a2d5c1e6b3f0a9d4c7e2b1a60',
              sha256,
              sha512: '9f2c1e0d8b7a69584736251403f2e1d0c9b8a7968574635241302f1e0d9c8b7a6958473625140f3e2d1c0b9a8978675645342312f1e0d9c8b7a69584736251',
              blake3: '4d2e8a1c9b7f6e5d3c2b1a0f9e8d7c6b5a4938271605f4e3d2c1b0a9f8e7d6c5',
            };
          }
          return n++;
        },
      };
      window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener: () => {} };
    },
    { mac, desktop, iso: ISO, sha256: SHA256 },
  );
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(URL + hash);
  // macOS draws the traffic lights itself, so a browser never shows them: paint them in.
  if (mac && desktop) {
    await page.addStyleTag({
      content: `body::after{content:'';position:fixed;z-index:9999;left:14px;top:calc(var(--tb,40px)/2 - 6px);width:12px;height:12px;border-radius:50%;
        background:#ff5f57;box-shadow:20px 0 #febc2e,40px 0 #28c840;pointer-events:none}`,
    });
  }
  await page.waitForTimeout(800);
  return page;
}

async function shot(page, file) {
  const buf = await page.screenshot(file ? { path: path.join(out, file) } : {});
  await page.context().close();
  return buf;
}

async function hashAFile(page) {
  await page.getByRole('button', { name: 'Files' }).click();
  await page.locator('textarea').last().fill(`${SHA256} *${ISO}`);
  await page.getByText('Drop files here or click to choose').click();
  await page.waitForSelector('text=checksum matches', { timeout: 10_000 });
  await page.waitForTimeout(300);
}

// 1. The four tools in the grid.
const tools = {
  'tool-hash.png': async () => { const p = await open({ dark: true, hash: '#/hash' }); await hashAFile(p); return p; },
  'tool-convert.png': () => open({ hash: '#/convert' }),
  'tool-cron.png': () => open({ dark: true, mac: true, hash: '#/cron' }),
  'tool-regex.png': () => open({ mac: true, hash: '#/regex' }),
};
for (const [file, make] of Object.entries(tools)) await shot(await make(), file);

// 2. Hero: light and dark Desktop windows on the brand background.
const light = await shot(await open({ hash: '#/' }), null);
const dark = await shot(await open({ dark: true, mac: true, hash: '#/hash' }).then(async (p) => (await hashAFile(p), p)), null);
await composeHero(light, dark);

// 3. GIF: Ctrl K, type, Enter, the tool opens.
await recordPaletteGif();

await browser.close();
stop();
if (errors.length) {
  console.error('Page errors:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('Wrote', fs.readdirSync(out).join(', '));

async function composeHero(lightPng, darkPng) {
  const logo = fs.readFileSync(path.join(root, 'docs/brand/logo.svg')).toString('base64');
  const img = (b) => `data:image/png;base64,${b.toString('base64')}`;
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.setContent(`<!doctype html><html><body>
    <header><img src="data:image/svg+xml;base64,${logo}"><div><h1>Dougu <span lang="ja">道具</span></h1>
    <p>Developer tools that never leave your machine. Web, Windows, macOS and Linux.</p></div></header>
    <div class="win a"><img src="${img(lightPng)}"></div><div class="win b"><img src="${img(darkPng)}"></div>
    <style>
      body{margin:0;width:1600px;height:900px;overflow:hidden;position:relative;font-family:Inter,system-ui,sans-serif;
        background:radial-gradient(circle at 80% 0%,#25523f 0,transparent 55%),linear-gradient(135deg,#14201b,#0c1310 70%)}
      header{position:absolute;left:72px;top:56px;display:flex;gap:24px;align-items:center;color:#e9f3ee}
      header img{width:84px;height:84px;border-radius:20px;box-shadow:0 10px 30px #0008}
      h1{margin:0;font-size:52px;letter-spacing:-1px} h1 span{color:#3ccf9a;font-weight:600}
      p{margin:6px 0 0;font-size:22px;color:#a9c2b6}
      .win{position:absolute;border-radius:12px;overflow:hidden;box-shadow:0 30px 80px #000a,0 0 0 1px #ffffff22}
      .win img{display:block;width:100%}
      .a{width:960px;left:72px;top:210px} .b{width:960px;left:568px;top:330px}
    </style></body></html>`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, 'hero.png') });
  await ctx.close();
}

async function recordPaletteGif() {
  const W = 1100, H = 690;
  const page = await open({ dark: true, hash: '#/', width: W, height: H, scale: 1 });
  const gif = GIFEncoder();
  const frame = async (holdMs) => {
    const png = PNG.sync.read(await page.screenshot());
    const palette = quantize(png.data, 256);
    gif.writeFrame(applyPalette(png.data, palette), png.width, png.height, { palette, delay: holdMs });
  };
  await frame(900);
  await page.keyboard.press('Control+k');
  await page.waitForTimeout(250);
  await frame(500);
  for (const ch of 'yaml') {
    await page.keyboard.type(ch);
    await page.waitForTimeout(120);
    await frame(160);
  }
  await frame(500);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(700);
  await frame(2400);
  gif.finish();
  fs.writeFileSync(path.join(out, 'palette.gif'), gif.bytes());
  await page.context().close();
}

async function waitFor(url) {
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`preview server did not start at ${url}`);
}
