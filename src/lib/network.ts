export function ipToInt(ip: string): number {
  const p = ip.trim().split('.');
  if (p.length !== 4 || p.some((x) => !/^\d{1,3}$/.test(x) || +x > 255)) throw new Error(`"${ip}" is not a valid IPv4 address.`);
  return p.reduce((n, x) => n * 256 + +x, 0);
}
export const intToIp = (n: number) => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join('.');

export interface Subnet {
  network: string; broadcast: string; mask: string; wildcard: string; first: string; last: string;
  prefix: number; total: number; usable: number; ipClass: string; isPrivate: boolean; binaryMask: string;
}

export function cidr(input: string): Subnet {
  const m = input.trim().match(/^([\d.]+)(?:\/(\d{1,2})|\s+([\d.]+))?$/);
  if (!m) throw new Error('Use a.b.c.d/nn or a.b.c.d 255.255.255.0');
  const ip = ipToInt(m[1]);
  let prefix: number;
  if (m[3]) {
    const mk = ipToInt(m[3]);
    const bits = mk.toString(2).padStart(32, '0');
    if (!/^1*0*$/.test(bits)) throw new Error('That subnet mask is not contiguous.');
    prefix = bits.indexOf('0') === -1 ? 32 : bits.indexOf('0');
  } else prefix = m[2] === undefined ? 32 : +m[2];
  if (prefix > 32) throw new Error('Prefix must be 0–32.');
  const size = 2 ** (32 - prefix);
  const mask = 2 ** 32 - size;
  const network = Math.floor(ip / size) * size;
  const broadcast = network + size - 1;
  const first = prefix >= 31 ? network : network + 1;
  const last = prefix >= 31 ? broadcast : broadcast - 1;
  const o1 = Math.floor(ip / 2 ** 24);
  const ipClass = o1 < 128 ? 'A' : o1 < 192 ? 'B' : o1 < 224 ? 'C' : o1 < 240 ? 'D (multicast)' : 'E (reserved)';
  const o2 = Math.floor(ip / 2 ** 16) % 256;
  const isPrivate = o1 === 10 || (o1 === 172 && o2 >= 16 && o2 <= 31) || (o1 === 192 && o2 === 168) || o1 === 127 || (o1 === 100 && o2 >= 64 && o2 <= 127);
  return {
    network: intToIp(network), broadcast: intToIp(broadcast), mask: intToIp(mask), wildcard: intToIp(size - 1),
    first: intToIp(first), last: intToIp(last), prefix, total: size,
    usable: prefix === 32 ? 1 : prefix === 31 ? 2 : size - 2, ipClass, isPrivate,
    binaryMask: mask.toString(2).padStart(32, '0').replace(/(.{8})(?!$)/g, '$1.'),
  };
}

export interface UaInfo { browser: string; engine: string; os: string; device: string; bot: boolean }

export function parseUserAgent(ua: string): UaInfo {
  const pick = (rules: [RegExp, string | ((m: RegExpMatchArray) => string)][]) => {
    for (const [re, f] of rules) { const m = ua.match(re); if (m) return typeof f === 'string' ? f.replace(/\$(\d)/g, (_, i) => m[+i] ?? '') : f(m); }
    return 'Unknown';
  };
  const v = (s: string) => s.split('.').slice(0, 2).join('.');
  const browser = pick([
    [/Edg(?:e|A|iOS)?\/([\d.]+)/, (m) => `Edge ${v(m[1])}`],
    [/OPR\/([\d.]+)/, (m) => `Opera ${v(m[1])}`],
    [/SamsungBrowser\/([\d.]+)/, (m) => `Samsung Internet ${v(m[1])}`],
    [/YaBrowser\/([\d.]+)/, (m) => `Yandex ${v(m[1])}`],
    [/coc_coc_browser\/([\d.]+)/, (m) => `Cốc Cốc ${v(m[1])}`],
    [/Vivaldi\/([\d.]+)/, (m) => `Vivaldi ${v(m[1])}`],
    [/Firefox\/([\d.]+)/, (m) => `Firefox ${v(m[1])}`],
    [/FxiOS\/([\d.]+)/, (m) => `Firefox ${v(m[1])}`],
    [/CriOS\/([\d.]+)/, (m) => `Chrome ${v(m[1])}`],
    [/Chrome\/([\d.]+)/, (m) => `Chrome ${v(m[1])}`],
    [/Version\/([\d.]+).*Safari/, (m) => `Safari ${v(m[1])}`],
    [/MSIE ([\d.]+)|Trident.*rv:([\d.]+)/, (m) => `Internet Explorer ${m[1] ?? m[2]}`],
    [/curl\/([\d.]+)/, (m) => `curl ${m[1]}`],
  ]);
  const engine = pick([[/Edg|Chrome|OPR|CriOS/, 'Blink'], [/Gecko\/\d+.*Firefox/, 'Gecko'], [/AppleWebKit/, 'WebKit'], [/Trident/, 'Trident']]);
  const os = pick([
    [/Windows NT 10\.0/, 'Windows 10/11'], [/Windows NT 6\.3/, 'Windows 8.1'], [/Windows NT 6\.1/, 'Windows 7'],
    [/iPhone OS ([\d_]+)/, (m) => `iOS ${m[1].replace(/_/g, '.')}`], [/iPad.*OS ([\d_]+)/, (m) => `iPadOS ${m[1].replace(/_/g, '.')}`],
    [/Mac OS X ([\d_.]+)/, (m) => `macOS ${m[1].replace(/_/g, '.')}`], [/Android ([\d.]+)/, (m) => `Android ${m[1]}`],
    [/CrOS/, 'ChromeOS'], [/Ubuntu/, 'Ubuntu'], [/Linux/, 'Linux'],
  ]);
  const device = /iPad|Tablet|SM-T/.test(ua) ? 'Tablet' : /Mobi|iPhone|Android.*Mobile/.test(ua) ? 'Mobile' : /bot|crawl|spider/i.test(ua) ? 'Bot' : 'Desktop';
  return { browser, engine, os, device, bot: /bot|crawl|spider|slurp|headless/i.test(ua) };
}
