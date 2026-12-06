import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/exceptions/errors.handler';
import { HttpStatus } from '../../../core/types/http-statuses';
import { TLoginInputDto } from '../../dto/login.input.dto';
import { authService } from '../../service/auth.service';
import { readClientIp, readClientTitle } from '../../utils/request-meta';
import { setRefreshCookie } from '../../utils/refresh-cookie';

export async function loginHandler(
  req: Request<{}, {}, TLoginInputDto>,
  res: Response,
) {
  try {
    const { accessToken, refreshToken } = await authService.login(req.body, {
      ip: readClientIp(req),
      title: readClientTitle(req),
    });
    setRefreshCookie(res, refreshToken);
    res.status(HttpStatus.Ok).send({ accessToken });
  } catch (error) {
    errorsHandler(error, res);
  }
}
