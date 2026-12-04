import { NextFunction, Response } from 'express';
import { jwtService } from '../adapters/jwt.service';
import { IdType } from '../../core/types/id';
import { RequestWithUserId } from '../../core/types/express';
import { HttpStatus } from '../../core/types/http-statuses';

export const accessTokenGuardMiddleware = async (
  req: RequestWithUserId<IdType>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  if (!req.headers.authorization) {
    res.sendStatus(HttpStatus.Unauthorized);
    return;
  }

  const [authType, token] = req.headers.authorization.split(' ');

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
