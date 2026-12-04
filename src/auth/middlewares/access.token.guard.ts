import { NextFunction, Response } from 'express';
import { jwtService } from '../adapters/jwt.service';
import { IdType } from '../../core/types/id';
import { RequestWithUserId } from '../../core/types/express';

export const accessTokenGuardMiddleware = async (
  req: RequestWithUserId<IdType>,
  res: Response,
  next: NextFunction,
) => {
  if (!req.headers.authorization) return res.sendStatus(401);

  const [authType, token] = req.headers.authorization.split(' ');

  if (authType !== 'Bearer' || !token) return res.sendStatus(401);

  const payload = await jwtService.verifyToken(token);
  if (payload) {
    req.user = { id: payload.userId };
    next();
    return;
  }

  res.sendStatus(401);
};
