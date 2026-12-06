import { Response } from 'express';
import { errorsHandler } from '../../../core/exceptions/errors.handler';
import { HttpStatus } from '../../../core/types/http-statuses';
import { RequestWithRefreshPayload } from '../../middlewares/refresh.token.guard';
import { authService } from '../../service/auth.service';
import { readClientIp, readClientTitle } from '../../utils/request-meta';
import { setRefreshCookie } from '../../utils/refresh-cookie';

export async function refreshTokenHandler(
  req: RequestWithRefreshPayload,
  res: Response,
) {
  try {
    const payload = req.refresh;
    if (!payload) {
      res.sendStatus(HttpStatus.Unauthorized);
      return;
    }

    const { accessToken, refreshToken } = await authService.refresh(payload, {
      ip: readClientIp(req),
      title: readClientTitle(req),
    });
    setRefreshCookie(res, refreshToken);
    res.status(HttpStatus.Ok).send({ accessToken });
  } catch (error) {
    errorsHandler(error, res);
  }
}
