import { base64Decode } from './encoding';

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  expiresAt?: Date;
  issuedAt?: Date;
  expired?: boolean;
}

export function decodeJwt(token: string, now = Date.now()): DecodedJwt {
  const parts = token.trim().replace(/^Bearer\s+/i, '').split('.');
  if (parts.length !== 3) throw new Error('A JWT has three dot-separated parts.');
  const header = JSON.parse(base64Decode(parts[0]));
  const payload = JSON.parse(base64Decode(parts[1]));
  const result: DecodedJwt = { header, payload, signature: parts[2] };
  if (typeof payload.exp === 'number') {
    result.expiresAt = new Date(payload.exp * 1000);
    result.expired = payload.exp * 1000 < now;
  }
  if (typeof payload.iat === 'number') result.issuedAt = new Date(payload.iat * 1000);
  return result;
}
