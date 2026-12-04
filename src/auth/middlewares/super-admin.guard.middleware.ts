import { NextFunction, Request, Response } from 'express';
import { HttpStatus } from '../../core/types/http-statuses';
import 'dotenv/config';

function readAuthorizationHeader(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (typeof auth === 'string') {
    return auth;
  }
  if (Array.isArray(auth) && typeof auth[0] === 'string') {
    return auth[0];
  }
  return undefined;
}

function decodeBasicCredentials(
  token: string,
): { username: string; password: string } | null {
  try {
    const credentials = Buffer.from(token, 'base64').toString('utf-8');
    const separatorIndex = credentials.indexOf(':');
    if (separatorIndex < 0) {
      return null;
    }
    return {
      username: credentials.slice(0, separatorIndex),
      password: credentials.slice(separatorIndex + 1),
    };
  } catch {
    return null;
  }
}

// Basic Auth: пропускает дальше только запросы с корректными логином и паролем супер-админа.
export const superAdminGuardMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const auth = readAuthorizationHeader(req);

  if (!auth) {
    res.sendStatus(HttpStatus.Unauthorized);
    return;
  }

  const [authType, token] = auth.split(' ');

  // Чекер шлёт и валидный Base64, и битые варианты вроде "Basic admin:qwerty".
  // Без токена Buffer.from бросает — запрос зависает, статус undefined.
  if (authType !== 'Basic' || !token) {
    res.sendStatus(HttpStatus.Unauthorized);
    return;
  }

  const credentials = decodeBasicCredentials(token);
  if (
    !credentials ||
    credentials.username !== process.env.ADMIN_USERNAME ||
    credentials.password !== process.env.ADMIN_PASSWORD
  ) {
    res.sendStatus(HttpStatus.Unauthorized);
    return;
  }

  next();
};
