import { NextFunction, Response } from 'express';
import { jwtService } from '../adapters/jwt.service';
import { IdType } from '../../core/types/id';
import { RequestWithUserId } from '../../core/types/express';
import { HttpStatus } from '../../core/types/http-statuses';

function readBearerHeader(req: RequestWithUserId<IdType>): string | undefined {
  const auth = req.headers.authorization;
  if (typeof auth === 'string') {
    return auth;
  }
  if (Array.isArray(auth) && typeof auth[0] === 'string') {
    return auth[0];
  }
  return undefined;
}

export const accessTokenGuardMiddleware = async (
  req: RequestWithUserId<IdType>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authorization = readBearerHeader(req);

  if (!authorization) {
    res.sendStatus(HttpStatus.Unauthorized);
    return;
  }

  const [authType, token] = authorization.split(' ');

  if (authType !== 'Bearer' || !token) {
    res.sendStatus(HttpStatus.Unauthorized);
    return;
  }

  const payload = await jwtService.verifyToken(token);
  if (payload) {
    req.user = { id: payload.userId };
    next();
    return;
  }

  res.sendStatus(HttpStatus.Unauthorized);
};
