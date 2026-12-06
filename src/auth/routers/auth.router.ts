import { Response, Router } from 'express';
import { inputValidationResultMiddleware } from '../../core/middlewares/validation/input-validation-result.middleware';
import { IdType } from '../../core/types/id';
import { RequestWithUserId } from '../../core/types/express';
import { AUTH_ROUTES } from '../constants/auth.paths';
import { accessTokenGuardMiddleware } from '../middlewares/access.token.guard';
import loginInputDtoValidation from '../validation/login.input-dto.validation-middleware';
import { loginHandler } from './handlers/login.handler';
import { refreshTokenHandler } from './handlers/refresh-token.handler';
import { logoutHandler } from './handlers/logout.handler';
import { refreshTokenGuardMiddleware } from '../middlewares/refresh.token.guard';
import { usersRepository } from '../../users/repositories/users.repository';
import { HttpStatus } from '../../core/types/http-statuses';
import userInputDtoValidation from '../../users/validation/user.input-dto.validation-middleware';
import { registrationHandler } from './handlers/registration.handler';
import { registrationConfirmationHandler } from './handlers/registration-confirmation.handler';
import { registrationEmailResendingHandler } from './handlers/registration-email-resending.handler';
import registrationConfirmationValidation from '../validation/registration-confirmation.input-dto.validation-middleware';
import registrationEmailResendingValidation from '../validation/registration-email-resending.input-dto.validation-middleware';

export const authRouter = Router();

authRouter.post(
  AUTH_ROUTES.LOGIN,
  loginInputDtoValidation,
  inputValidationResultMiddleware,
  loginHandler,
);

authRouter.post(
  AUTH_ROUTES.REFRESH_TOKEN,
  refreshTokenGuardMiddleware,
  refreshTokenHandler,
);

authRouter.post(AUTH_ROUTES.LOGOUT, refreshTokenGuardMiddleware, logoutHandler);

authRouter.post(
  AUTH_ROUTES.REGISTRATION,
  userInputDtoValidation,
  inputValidationResultMiddleware,
  registrationHandler,
);

authRouter.post(
  AUTH_ROUTES.REGISTRATION_CONFIRMATION,
  registrationConfirmationValidation,
  inputValidationResultMiddleware,
  registrationConfirmationHandler,
);

authRouter.post(
  AUTH_ROUTES.REGISTRATION_EMAIL_RESENDING,
  registrationEmailResendingValidation,
  inputValidationResultMiddleware,
  registrationEmailResendingHandler,
);

authRouter.get(
  AUTH_ROUTES.ME,
  accessTokenGuardMiddleware,
  async (req: RequestWithUserId<IdType>, res: Response): Promise<void> => {
    const userId = req.user?.id as string;

    if (!userId) {
      res.sendStatus(HttpStatus.Unauthorized);
      return;
    }
    const me = await usersRepository.findById(userId);
    const response = {
      email: me?.email,
      login: me?.login,
      userId: me?._id.toString(),
    };

    res.status(HttpStatus.Ok).send(response);
  },
);
