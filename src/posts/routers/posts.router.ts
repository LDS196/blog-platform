import { RequestHandler, Router } from 'express';
import { accessTokenGuardMiddleware } from '../../auth/middlewares/access.token.guard';
import { superAdminGuardMiddleware } from '../../auth/middlewares/super-admin.guard.middleware';
import { createPostCommentHandler } from '../../comments/routers/handlers/create-post-comment.handler';
import { getPostCommentsHandler } from '../../comments/routers/handlers/get-post-comments.handler';
import { CommentSortField } from '../../comments/dto/comment-sort-field';
import commentInputDtoValidation from '../../comments/validation/comment.input-dto.validation-middleware';
import { inputValidationResultMiddleware } from '../../core/middlewares/validation/input-validation-result.middleware';
import { idValidation } from '../../core/middlewares/validation/params-id.validation.middleware';
import { paginationAndSortingValidation } from '../../core/middlewares/validation/query-pagination-sorting.validation.middleware';
import { sanitizeQueryParams } from '../../core/middlewares/validation/sanitize-query.middleware';
import { POSTS_ROUTES } from '../constants/posts.paths';
import { PostSortField } from '../dto/post-sort-field';
import postInputDtoValidation from '../validation/post.input-dto.validation-middleware';
import { createPostHandler } from './handlers/create-post.handler';
import { deletePostHandler } from './handlers/delete-post.handler';
import { getPostHandler } from './handlers/get-post.handler';
import { getPostsListHandler } from './handlers/get-posts-list.handler';
import { updatePostHandler } from './handlers/update-post.handler';

export const postsRouter = Router();

postsRouter
  .get(
    POSTS_ROUTES.ROOT,
    paginationAndSortingValidation(PostSortField),
    inputValidationResultMiddleware,
    sanitizeQueryParams,
    getPostsListHandler as unknown as RequestHandler,
  )
  .get(
    POSTS_ROUTES.COMMENTS,
    idValidation,
    paginationAndSortingValidation(CommentSortField),
    inputValidationResultMiddleware,
    sanitizeQueryParams,
    getPostCommentsHandler as unknown as RequestHandler,
  )
  .post(
    POSTS_ROUTES.COMMENTS,
    accessTokenGuardMiddleware,
    idValidation,
    commentInputDtoValidation,
    inputValidationResultMiddleware,
    createPostCommentHandler,
  )
  .get(
    POSTS_ROUTES.BY_ID,
    idValidation,
    inputValidationResultMiddleware,
    getPostHandler,
  )
  .post(
    POSTS_ROUTES.ROOT,
    superAdminGuardMiddleware,
    postInputDtoValidation,
    inputValidationResultMiddleware,
    createPostHandler,
  )
  .put(
    POSTS_ROUTES.BY_ID,
    superAdminGuardMiddleware,
    idValidation,
    postInputDtoValidation,
    inputValidationResultMiddleware,
    updatePostHandler,
  )
  .delete(
    POSTS_ROUTES.BY_ID,
    superAdminGuardMiddleware,
    idValidation,
    inputValidationResultMiddleware,
    deletePostHandler,
  );
