import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/exceptions/errors.handler';
import { TUserInputDto } from '../../../users/dto/user.input.dto';
import { authService } from '../../service/auth.service';
import { sendRegistrationEmailAfterResponse } from './send-registration-email-after-response';

export async function registrationHandler(
  req: Request<{}, {}, TUserInputDto>,
  res: Response,
) {
  try {
    const created = await authService.register(req.body);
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
