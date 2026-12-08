import { describe, expect, it } from 'vitest';
import { csvToObjects, objectsToCsv, parseCsv } from './csv';
import { jsonToTs } from './json-to-ts';
import { describeCron, nextRuns, parseCron } from './cron';
import { parseCurl, toAxios, toFetch } from './curl';
import { cidr, parseUserAgent } from './network';
import { groupDigits, lineCounts, octalToSymbolic, parseBigInt, processLines, symbolicToOctal } from './misc';
import { escapeString, unescapeString } from './escape';
import { fakePerson, loremParagraphs } from './fake';

describe('csv', () => {
  it('parses quotes and newlines', () => {
    expect(parseCsv('a,b\n"x, y","he said ""hi"""\n')).toEqual([['a', 'b'], ['x, y', 'he said "hi"']]);
    expect(csvToObjects('n,ok\n1,true')).toEqual([{ n: 1, ok: true }]);
    expect(objectsToCsv([{ a: 1, b: 'x,y' }, { a: 2, c: true }])).toBe('a,b,c\n1,"x,y",\n2,,true');
  });
});

describe('json-to-ts', () => {
  it('builds nested interfaces with optional fields', () => {
    const out = jsonToTs({ id: 1, tags: ['a'], users: [{ name: 'x', age: 2 }, { name: 'y' }], 'bad-key': null }, 'Root');
    expect(out).toContain('export interface User {\n  name: string;\n  age?: number;\n}');
    expect(out).toContain('users: User[];');
    expect(out).toContain('"bad-key": null;');
    expect(out).toContain('tags: string[];');
  });
});

describe('cron', () => {
  it('describes and schedules', () => {
    const c = parseCron('*/15 9-17 * * 1-5');
    expect(describeCron(c)).toContain('Monday');
    const runs = nextRuns(c, new Date(2026, 11, 5, 18, 0)); // Saturday evening
    expect(runs[0]).toEqual(new Date(2026, 11, 7, 9, 0));
    expect(runs[1]).toEqual(new Date(2026, 11, 7, 9, 15));
    expect(describeCron(parseCron('0 9 * * *'))).toBe('At 09:00.');
    expect(nextRuns(parseCron('@monthly'), new Date(2026, 0, 15))[0]).toEqual(new Date(2026, 1, 1, 0, 0));
    expect(() => parseCron('61 * * * *')).toThrow();
    expect(() => parseCron('* * *')).toThrow();
  });
});

describe('curl', () => {
  it('parses a typical command', () => {
    const r = parseCurl(`curl 'https://api.test/x' -H 'Authorization: Bearer t' \\\n  -H "Content-Type: application/json" --data-raw '{"a":1}'`);
    expect(r.method).toBe('POST');
    expect(r.headers).toContainEqual(['Authorization', 'Bearer t']);
    expect(toFetch(r)).toContain('JSON.stringify({');
    expect(toAxios(r)).toContain("method: 'post'");
    expect(parseCurl('curl -G https://a.test -d q=1').url).toBe('https://a.test?q=1');
  });
});

describe('network', () => {
  it('cidr', () => {
    const s = cidr('192.168.1.130/26');
    expect(s.network).toBe('192.168.1.128');
    expect(s.broadcast).toBe('192.168.1.191');
    expect(s.usable).toBe(62);
    expect(s.isPrivate).toBe(true);
    expect(cidr('10.0.0.1 255.255.0.0').prefix).toBe(16);
    expect(() => cidr('300.1.1.1/8')).toThrow();
  });
  it('user agent', () => {
    const u = parseUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.2903.86');
    expect(u.browser).toBe('Edge 131.0');
    expect(u.os).toBe('Windows 10/11');
    expect(parseUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1').device).toBe('Mobile');
  });
});

describe('misc', () => {
  it('chmod', () => {
    expect(octalToSymbolic('755')).toBe('rwxr-xr-x');
    expect(octalToSymbolic('4755')).toBe('rwsr-xr-x');
    expect(symbolicToOctal('rw-r--r--')).toBe('644');
    expect(symbolicToOctal('-rwxr-xr-t')).toBe('1755');
  });
  it('bases', () => {
    expect(parseBigInt('0xff', 16)).toBe(255n);
    expect(parseBigInt('1010', 2)).toBe(10n);
    expect(() => parseBigInt('129', 8)).toThrow();
    expect(groupDigits('11111111', 4)).toBe('1111 1111');
  });
  it('lines', () => {
    const o = { trim: true, removeEmpty: true, dedupe: true, caseInsensitive: true, sort: 'natural' as const, reverse: false };
    expect(processLines(' b10\nb2\n\nB2\na', o)).toEqual(['a', 'b2', 'b10']);
    expect(lineCounts('x\ny\nx', false)[0]).toEqual(['x', 2]);
  });
});

describe('escape', () => {
  it('round trips', () => {
    const s = `It's "a"\n<b>&\\ ${'${x}'}`;
    for (const k of ['JSON', 'JavaScript', 'SQL', 'Regex', 'Shell'] as const) expect(unescapeString(escapeString(s, k), k)).toBe(s);
    expect(escapeString('<a href="x">', 'HTML')).toBe('&lt;a href=&quot;x&quot;&gt;');
  });
});

describe('fake', () => {
  it('generates', () => {
    const p = fakePerson('vi', ['name', 'email', 'phone']);
    expect(String(p.email)).toMatch(/^[a-z]+\.[a-z]+\d+@/);
    expect(String(p.phone)).toMatch(/^0\d{9}$/);
    expect(loremParagraphs(2).split('\n\n')).toHaveLength(2);
  });
});
