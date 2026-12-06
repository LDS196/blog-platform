import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import { appConfig } from '../../core/config/config';
import { TRefreshTokenPayload } from '../types/session';

export const jwtService = {
  async createToken(userId: string): Promise<string> {
    const accessSignOptions: SignOptions = {
      expiresIn: appConfig.AC_TIME,
    };
    return jwt.sign({ userId }, appConfig.AC_SECRET, accessSignOptions);
  },

  async createRefreshToken(
    userId: string,
    deviceId: string,
    jti: string,
  ): Promise<string> {
    const refreshSignOptions: SignOptions = {
      expiresIn: appConfig.RT_TIME,
    };
    return jwt.sign(
      { userId, deviceId, jti },
      appConfig.RT_SECRET,
      refreshSignOptions,
    );
  },

  async decodeToken(token: string): Promise<JwtPayload | null> {
    try {
      return jwt.decode(token) as JwtPayload | null;
    } catch (e: unknown) {
      console.error("Can't decode token", e);
      return null;
    }
  },

  async verifyToken(token: string): Promise<{ userId: string } | null> {
    try {
      return jwt.verify(token, appConfig.AC_SECRET) as { userId: string };
    } catch {
      console.error('Token verify some error');
      return null;
    }
  },

  async verifyRefreshToken(
    token: string,
  ): Promise<TRefreshTokenPayload | null> {
    try {
      const payload = jwt.verify(token, appConfig.RT_SECRET) as JwtPayload & {
        userId?: string;
        deviceId?: string;
        jti?: string;
      };

      if (
        typeof payload.userId !== 'string' ||
        typeof payload.deviceId !== 'string' ||
        typeof payload.jti !== 'string' ||
        typeof payload.iat !== 'number' ||
        typeof payload.exp !== 'number'
      ) {
        return null;
      }

      return {
        userId: payload.userId,
        deviceId: payload.deviceId,
        jti: payload.jti,
        iat: payload.iat,
        exp: payload.exp,
      };
    } catch {
      return null;
    }
  },
};
