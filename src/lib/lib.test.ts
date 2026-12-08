import { describe, expect, it } from 'vitest';
import { base64Decode, base64Encode, urlDecode, urlEncode } from './encoding';
import { formatJson } from './json';
import { decodeJwt } from './jwt';
import { caseConverters, textStats } from './text';
import { parseTimeInput } from './time';
import { formatColor, parseColor } from './color';
import { entropyBits, generatePassword } from './password';
import { hashText } from './hash';
import { runRegex } from './regex';

describe('encoding', () => {
  it('round-trips unicode base64', () => {
    const s = 'Xin chào 👋';
    expect(base64Decode(base64Encode(s))).toBe(s);
    expect(base64Decode(base64Encode(s, true))).toBe(s);
    expect(base64Encode('hi?>')).toBe('aGk/Pg==');
    expect(base64Encode('hi?>', true)).toBe('aGk_Pg');
  });
  it('url encodes', () => {
    expect(urlEncode('a b&c')).toBe('a%20b%26c');
    expect(urlDecode('a+b%26c')).toBe('a b&c');
  });
});

describe('json', () => {
  it('formats, minifies and sorts', () => {
    expect(formatJson('{"b":1,"a":[1]}', 'min', true)).toEqual({ ok: true, output: '{"a":[1],"b":1}' });
    expect(formatJson('{', 2).ok).toBe(false);
  });
});

describe('jwt', () => {
  it('decodes claims and expiry', () => {
    const t = `${base64Encode('{"alg":"HS256"}', true)}.${base64Encode('{"sub":"1","exp":1000}', true)}.sig`;
    const d = decodeJwt(`Bearer ${t}`, 2_000_000);
    expect(d.header.alg).toBe('HS256');
    expect(d.payload.sub).toBe('1');
    expect(d.expired).toBe(true);
    expect(() => decodeJwt('abc')).toThrow();
  });
});

describe('text', () => {
  it('converts case', () => {
    expect(caseConverters.camelCase('Hello world_again')).toBe('helloWorldAgain');
    expect(caseConverters.snake_case('parseHTTPResponse')).toBe('parse_http_response');
    expect(caseConverters['kebab-case']('FooBar baz')).toBe('foo-bar-baz');
  });
  it('counts', () => {
    const s = textStats('One two. Three!\n\nFour');
    expect(s.words).toBe(4);
    expect(s.paragraphs).toBe(2);
    expect(s.sentences).toBe(3);
    expect(textStats('').words).toBe(0);
  });
});

describe('time', () => {
  it('detects seconds vs ms', () => {
    expect(parseTimeInput('1700000000')?.unit).toBe('seconds');
    expect(parseTimeInput('1700000000000')?.date.toISOString()).toBe('2023-11-14T22:13:20.000Z');
    expect(parseTimeInput('nope')).toBeNull();
  });
});

describe('color', () => {
  it('parses and formats', () => {
    expect(formatColor(parseColor('#0af')!).rgb).toBe('rgb(0, 170, 255)');
    expect(formatColor(parseColor('hsl(0, 100%, 50%)')!).hex).toBe('#ff0000');
    expect(parseColor('rgba(1,2,3,0.5)')!.a).toBe(0.5);
    expect(parseColor('zzz')).toBeNull();
  });
});

describe('password', () => {
  it('honours options', () => {
    const o = { length: 24, lower: false, upper: false, digits: true, symbols: false, avoidAmbiguous: true };
    const p = generatePassword(o);
    expect(p).toMatch(/^[2-9]{24}$/);
    expect(entropyBits(o)).toBe(Math.round(24 * Math.log2(8)));
  });
});

describe('hash', () => {
  it('sha-256', async () => {
    expect(await hashText('abc', 'SHA-256')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
});

describe('regex', () => {
  it('finds matches with groups', () => {
    const m = runRegex('(?<y>\\d{4})-(\\d{2})', '', 'a 2024-05 b 1999-12');
    expect(m).toHaveLength(2);
    expect(m[1].named?.y).toBe('1999');
    expect(m[0].groups).toEqual(['2024', '05']);
  });
});
