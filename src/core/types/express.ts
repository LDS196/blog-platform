import { Request } from 'express';

export type RequestWithUserId<T> = Request & {
  user?: T;
};
