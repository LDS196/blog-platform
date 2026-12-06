import cookieParser from 'cookie-parser';
import express, { Express, Request, Response } from 'express';
import { HttpStatus } from './core/types/http-statuses';
import { BLOGS_PATH } from './blogs/constants/blogs.paths';
import { blogsRouter } from './blogs/routers/blogs.router';
import { POSTS_PATH } from './posts/constants/posts.paths';
import { postsRouter } from './posts/routers/posts.router';
import { TESTING_PATH } from './testing/constants/testing.paths';
import { testingRouter } from './testing/routers/testing.router';
import { USERS_PATH } from './users/constants/users.paths';
import { AUTH_PATH } from './auth/constants/auth.paths';
import { COMMENTS_PATH } from './comments/constants/comments.paths';
import { commentsRouter } from './comments/routers/comments.router';
import { setupSwagger } from './core/swagger/setup-swagger';
import { usersRouter } from './users/routers/users.router';
import { authRouter } from './auth/routers/auth.router';

export const setupApp = (app: Express) => {
  app.use(express.json());
  app.use(cookieParser());
  // Health-check: простой ответ, что сервер жив.
  app.get('/', (reg: Request, res: Response) => {
    res.status(HttpStatus.Ok).send('Hello world!');
  });

  setupSwagger(app);

  app.use(BLOGS_PATH, blogsRouter);
  app.use(POSTS_PATH, postsRouter);
  app.use(COMMENTS_PATH, commentsRouter);
  app.use(USERS_PATH, usersRouter);
  app.use(AUTH_PATH, authRouter);
  app.use(TESTING_PATH, testingRouter);
};
