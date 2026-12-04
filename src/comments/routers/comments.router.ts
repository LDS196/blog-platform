import { Router } from 'express';
import { accessTokenGuardMiddleware } from '../../auth/middlewares/access.token.guard';
import { inputValidationResultMiddleware } from '../../core/middlewares/validation/input-validation-result.middleware';
import { idValidation } from '../../core/middlewares/validation/params-id.validation.middleware';
import { COMMENTS_ROUTES } from '../constants/comments.paths';
import commentInputDtoValidation from '../validation/comment.input-dto.validation-middleware';
import { deleteCommentHandler } from './handlers/delete-comment.handler';
import { getCommentHandler } from './handlers/get-comment.handler';
import { updateCommentHandler } from './handlers/update-comment.handler';

export const commentsRouter = Router();

commentsRouter
  .get(
    COMMENTS_ROUTES.BY_ID,
    idValidation,
    inputValidationResultMiddleware,
    getCommentHandler,
  )
  .put(
    COMMENTS_ROUTES.BY_ID,
    accessTokenGuardMiddleware,
    idValidation,
    commentInputDtoValidation,
    inputValidationResultMiddleware,
    updateCommentHandler,
  )
  .delete(
    COMMENTS_ROUTES.BY_ID,
    accessTokenGuardMiddleware,
    idValidation,
    inputValidationResultMiddleware,
    deleteCommentHandler,
  );
