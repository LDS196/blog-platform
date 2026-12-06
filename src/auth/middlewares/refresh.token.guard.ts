import { NextFunction, Request, Response } from 'express';
import { HttpStatus } from '../../core/types/http-statuses';
import { jwtService } from '../adapters/jwt.service';
import { TRefreshTokenPayload } from '../types/session';
import { REFRESH_TOKEN_COOKIE } from '../utils/refresh-cookie';

export type RequestWithRefreshPayload = Request & {
  refresh?: TRefreshTokenPayload;
};

export const refreshTokenGuardMiddleware = async (
  req: RequestWithRefreshPayload,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const token = req.cookies?.[REFRESH_TOKEN_COOKIE];

  if (typeof token !== 'string' || token === '') {
    res.sendStatus(HttpStatus.Unauthorized);
    return;
  }

  const payload = await jwtService.verifyRefreshToken(token);
  if (!payload) {
    res.sendStatus(HttpStatus.Unauthorized);
    return;
  }

  req.refresh = payload;
  next();
};
