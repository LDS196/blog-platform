import { Response } from 'express';
import { errorsHandler } from '../../../core/exceptions/errors.handler';
import { HttpStatus } from '../../../core/types/http-statuses';
import { RequestWithRefreshPayload } from '../../middlewares/refresh.token.guard';
import { authService } from '../../service/auth.service';
import { clearRefreshCookie } from '../../utils/refresh-cookie';

export async function logoutHandler(
  req: RequestWithRefreshPayload,
  res: Response,
) {
  try {
    const payload = req.refresh;
    if (!payload) {
      res.sendStatus(HttpStatus.Unauthorized);
      return;
    }

    await authService.logout(payload);
    clearRefreshCookie(res);
    res.sendStatus(HttpStatus.NoContent);
  } catch (error) {
    errorsHandler(error, res);
  }
}
