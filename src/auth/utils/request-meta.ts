import { Request } from 'express';

export function readClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded !== '') {
    return forwarded.split(',')[0].trim();
  }
  return req.ip ?? req.socket.remoteAddress ?? '';
}

export function readClientTitle(req: Request): string {
  const userAgent = req.headers['user-agent'];
  return typeof userAgent === 'string' && userAgent !== ''
    ? userAgent
    : 'unknown';
}
