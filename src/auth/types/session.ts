export type TSession = {
  userId: string;
  deviceId: string;
  jti: string;
  issuedAt: string;
  expiresAt: string;
  ip: string;
  title: string;
};

export type TRefreshTokenPayload = {
  userId: string;
  deviceId: string;
  jti: string;
  iat: number;
  exp: number;
};

export function issuedAtFromIat(iat: number): string {
  return new Date(iat * 1000).toISOString();
}
