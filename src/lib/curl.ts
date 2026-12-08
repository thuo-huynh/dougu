export interface CurlRequest { method: string; url: string; headers: [string, string][]; body?: string; user?: string }

export function tokenize(cmd: string): string[] {
  const s = cmd.replace(/\\\r?\n/g, ' ').replace(/\^\r?\n/g, ' ').trim();
  const out: string[] = [];
  let cur = '';
  let q: string | null = null;
  let has = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === q) q = null;
      else if (c === '\\' && q === '"' && i + 1 < s.length) cur += s[++i];
      else cur += c;
    } else if (c === "'" || c === '"') { q = c; has = true; }
    else if (c === '$' && s[i + 1] === "'") { q = "'"; has = true; i++; }
    else if (c === '\\' && i + 1 < s.length) cur += s[++i];
    else if (/\s/.test(c)) { if (cur || has) out.push(cur); cur = ''; has = false; }
    else cur += c;
  }
  if (q) throw new Error('Unclosed quote in the command.');
  if (cur || has) out.push(cur);
  return out;
}

export function parseCurl(cmd: string): CurlRequest {
  const t = tokenize(cmd);
  if (t[0] !== 'curl') throw new Error('The command should start with curl.');
  const req: CurlRequest = { method: '', url: '', headers: [] };
  const data: string[] = [];
  let get = false;
  for (let i = 1; i < t.length; i++) {
    const a = t[i];
    const next = () => { if (i + 1 >= t.length) throw new Error(`${a} needs a value.`); return t[++i]; };
    if (a === '-X' || a === '--request') req.method = next().toUpperCase();
    else if (a === '-H' || a === '--header') { const h = next(); const k = h.indexOf(':'); if (k > 0) req.headers.push([h.slice(0, k).trim(), h.slice(k + 1).trim()]); }
    else if (['-d', '--data', '--data-raw', '--data-binary', '--data-ascii', '--json'].includes(a)) {
      data.push(next());
      if (a === '--json') { req.headers.push(['Content-Type', 'application/json'], ['Accept', 'application/json']); }
    }
    else if (a === '--data-urlencode') data.push(next().replace(/=(.*)$/, (_, v: string) => '=' + encodeURIComponent(v)));
    else if (a === '-u' || a === '--user') req.user = next();
    else if (a === '-b' || a === '--cookie') req.headers.push(['Cookie', next()]);
    else if (a === '-A' || a === '--user-agent') req.headers.push(['User-Agent', next()]);
    else if (a === '-e' || a === '--referer') req.headers.push(['Referer', next()]);
    else if (a === '-G' || a === '--get') get = true;
    else if (a === '-I' || a === '--head') req.method = 'HEAD';
    else if (a === '--url') req.url = next();
    else if (['-o', '--output', '-w', '--write-out', '-m', '--max-time', '--connect-timeout', '-x', '--proxy', '-F', '--form', '--retry', '--cacert', '--cert', '--key', '-T', '--upload-file'].includes(a)) i++;
    else if (a.startsWith('-')) continue;
    else if (!req.url) req.url = a;
  }
  if (!req.url) throw new Error('No URL found.');
  if (data.length) {
    if (get) req.url += (req.url.includes('?') ? '&' : '?') + data.join('&');
    else {
      req.body = data.join('&');
      if (!req.headers.some(([k]) => k.toLowerCase() === 'content-type')) req.headers.push(['Content-Type', 'application/x-www-form-urlencoded']);
    }
  }
  req.method ||= req.body ? 'POST' : 'GET';
  return req;
}

const js = (s: string) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;

function bodyExpr(req: CurlRequest): { expr: string; json: boolean } | undefined {
  if (req.body === undefined) return undefined;
  const ct = req.headers.find(([k]) => k.toLowerCase() === 'content-type')?.[1] ?? '';
  if (ct.includes('json')) {
    try { return { expr: JSON.stringify(JSON.parse(req.body), null, 2).replace(/\n/g, '\n  '), json: true }; } catch { /* fall through */ }
  }
  return { expr: js(req.body), json: false };
}

function headerLines(req: CurlRequest, indent: string) {
  const h = [...req.headers];
  if (req.user) h.push(['Authorization', `Basic ${btoa(req.user)}`]);
  return h.map(([k, v]) => `${indent}${js(k)}: ${js(v)},`).join('\n');
}

export function toFetch(req: CurlRequest): string {
  const b = bodyExpr(req);
  const opts = [`  method: ${js(req.method)},`];
  if (req.headers.length || req.user) opts.push(`  headers: {\n${headerLines(req, '    ')}\n  },`);
  if (b) opts.push(`  body: ${b.json ? `JSON.stringify(${b.expr})` : b.expr},`);
  return `const res = await fetch(${js(req.url)}, {\n${opts.join('\n')}\n});\nconst data = await res.json();`;
}

export function toAxios(req: CurlRequest): string {
  const b = bodyExpr(req);
  const opts = [`  method: ${js(req.method.toLowerCase())},`, `  url: ${js(req.url)},`];
  if (req.headers.length || req.user) opts.push(`  headers: {\n${headerLines(req, '    ')}\n  },`);
  if (b) opts.push(`  data: ${b.expr},`);
  return `import axios from 'axios';\n\nconst { data } = await axios({\n${opts.join('\n')}\n});`;
}
