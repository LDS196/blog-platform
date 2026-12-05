import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/exceptions/errors.handler';
import { HttpStatus } from '../../../core/types/http-statuses';
import { TRegistrationConfirmationInputDto } from '../../dto/registration-confirmation.input.dto';
import { authService } from '../../service/auth.service';

export async function registrationConfirmationHandler(
  req: Request<{}, {}, TRegistrationConfirmationInputDto>,
  res: Response,
) {
  try {
    await authService.confirmRegistration(req.body.code);
    res.sendStatus(HttpStatus.NoContent);
  } catch (error) {
    errorsHandler(error, res);
  }
}
