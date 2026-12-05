import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/exceptions/errors.handler';
import { HttpStatus } from '../../../core/types/http-statuses';
import { TUserInputDto } from '../../../users/dto/user.input.dto';
import { authService } from '../../service/auth.service';

export async function registrationHandler(
  req: Request<{}, {}, TUserInputDto>,
  res: Response,
) {
  try {
    const created = await authService.register(req.body);
    await authService.sendRegistrationEmail(
      created.email,
      created.confirmationCode,
    );
    res.sendStatus(HttpStatus.NoContent);
  } catch (error) {
    errorsHandler(error, res);
  }
}
