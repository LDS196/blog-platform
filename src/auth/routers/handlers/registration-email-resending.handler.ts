import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/exceptions/errors.handler';
import { HttpStatus } from '../../../core/types/http-statuses';
import { TRegistrationEmailResendingInputDto } from '../../dto/registration-email-resending.input.dto';
import { authService } from '../../service/auth.service';

export async function registrationEmailResendingHandler(
  req: Request<{}, {}, TRegistrationEmailResendingInputDto>,
  res: Response,
) {
  try {
    const created = await authService.resendRegistrationEmail(req.body.email);
    await authService.sendRegistrationEmail(
      created.email,
      created.confirmationCode,
    );
    res.sendStatus(HttpStatus.NoContent);
  } catch (error) {
    errorsHandler(error, res);
  }
}
