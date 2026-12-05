import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/exceptions/errors.handler';
import { TRegistrationEmailResendingInputDto } from '../../dto/registration-email-resending.input.dto';
import { authService } from '../../service/auth.service';
import { sendRegistrationEmailAfterResponse } from './send-registration-email-after-response';

export async function registrationEmailResendingHandler(
  req: Request<{}, {}, TRegistrationEmailResendingInputDto>,
  res: Response,
) {
  try {
    const created = await authService.resendRegistrationEmail(req.body.email);
    await sendRegistrationEmailAfterResponse(res, () =>
      authService.sendRegistrationEmail(
        created.email,
        created.confirmationCode,
      ),
    );
  } catch (error) {
    errorsHandler(error, res);
  }
}
