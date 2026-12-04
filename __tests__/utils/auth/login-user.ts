import request from 'supertest';
import { Express } from 'express';
import { AUTH_PATH } from '../../../src/auth/constants/auth.paths';
import { HttpStatus } from '../../../src/core/types/http-statuses';

export async function loginUser(
  app: Express,
  loginOrEmail: string,
  password: string,
): Promise<string> {
  const response = await request(app)
    .post(`${AUTH_PATH}/login`)
    .send({ loginOrEmail, password })
    .expect(HttpStatus.Ok);

  return response.body.accessToken as string;
}
