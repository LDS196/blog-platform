import { Response, Router } from 'express';
import { inputValidationResultMiddleware } from '../../core/middlewares/validation/input-validation-result.middleware';
import { IdType } from '../../core/types/id';
import { RequestWithUserId } from '../../core/types/express';
import { AUTH_ROUTES } from '../constants/auth.paths';
import { accessTokenGuardMiddleware } from '../middlewares/access.token.guard';
import loginInputDtoValidation from '../validation/login.input-dto.validation-middleware';
import { loginHandler } from './handlers/login.handler';
import { usersRepository } from '../../users/repositories/users.repository';
import { HttpStatus } from '../../core/types/http-statuses';

export const authRouter = Router();

authRouter.post(
  AUTH_ROUTES.LOGIN,
  loginInputDtoValidation,
  inputValidationResultMiddleware,
  loginHandler,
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
