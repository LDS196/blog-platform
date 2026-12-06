import request from 'supertest';
import express from 'express';
import { setupApp } from '../../../src/setup-app';
import { HttpStatus } from '../../../src/core/types/http-statuses';
import { AUTH_PATH } from '../../../src/auth/constants/auth.paths';
import { clearDb } from '../../utils/clear-db';
import { createUser } from '../../utils/users/create-user';
import { getUserDto } from '../../utils/users/get-user-dto';
import { nodemailerService } from '../../../src/auth/adapters/nodemailer.service';

describe('Auth API', () => {
  const app = express();
  setupApp(app);

  const loginPath = `${AUTH_PATH}/login`;
  const registrationPath = `${AUTH_PATH}/registration`;
  const confirmationPath = `${AUTH_PATH}/registration-confirmation`;
  const resendingPath = `${AUTH_PATH}/registration-email-resending`;

  beforeEach(async () => {
    await clearDb(app);
    jest.restoreAllMocks();
  });

  it('✅ should login by login and by email; POST /api/auth/login', async () => {
    const dto = getUserDto();
    await createUser(app, dto);

    await request(app)
      .post(loginPath)
      .send({ loginOrEmail: dto.login, password: dto.password })
      .expect(HttpStatus.Ok);

    await request(app)
      .post(loginPath)
      .send({ loginOrEmail: dto.email, password: dto.password })
      .expect(HttpStatus.Ok);
  });

  it('❌ should return 401 for wrong password and unknown login; POST /api/auth/login', async () => {
    const dto = getUserDto();
    await createUser(app, dto);

    await request(app)
      .post(loginPath)
      .send({ loginOrEmail: dto.login, password: 'wrong-password' })
      .expect(HttpStatus.Unauthorized);

    await request(app)
      .post(loginPath)
      .send({ loginOrEmail: 'missing-user', password: dto.password })
      .expect(HttpStatus.Unauthorized);
  });

  it('❌ should return 400 when login body is invalid; POST /api/auth/login', async () => {
    await request(app)
      .post(loginPath)
      .send({ loginOrEmail: 1, password: 'password1' })
      .expect(HttpStatus.BadRequest);
  });

  it('✅ should register user and confirm email; POST /api/auth/registration', async () => {
    const dto = getUserDto();
    const sendEmailMock = jest
      .spyOn(nodemailerService, 'sendEmail')
      .mockResolvedValue(true);

    await request(app)
      .post(registrationPath)
      .send(dto)
      .expect(HttpStatus.NoContent);

    expect(sendEmailMock).toHaveBeenCalledTimes(1);
    expect(sendEmailMock).toHaveBeenCalledWith(
      dto.email,
      expect.any(String),
      expect.any(Function),
    );

    const confirmationCode = sendEmailMock.mock.calls[0][1];

    await request(app)
      .post(confirmationPath)
      .send({ code: confirmationCode })
      .expect(HttpStatus.NoContent);

    await request(app)
      .post(confirmationPath)
      .send({ code: confirmationCode })
      .expect(HttpStatus.BadRequest);
  });

  it('❌ should return 400 when login or email already exists; POST /api/auth/registration', async () => {
    const dto = getUserDto();
    await createUser(app, dto);
    jest.spyOn(nodemailerService, 'sendEmail').mockResolvedValue(true);

    const loginConflict = await request(app)
      .post(registrationPath)
      .send({ ...getUserDto(), login: dto.login })
      .expect(HttpStatus.BadRequest);

    expect(loginConflict.body.errorsMessages).toEqual([
      { field: 'login', message: expect.any(String) },
    ]);

    const emailConflict = await request(app)
      .post(registrationPath)
      .send({ ...getUserDto(), email: dto.email })
      .expect(HttpStatus.BadRequest);

    expect(emailConflict.body.errorsMessages).toEqual([
      { field: 'email', message: expect.any(String) },
    ]);
  });

  it('✅ should resend confirmation email with a new code; POST /api/auth/registration-email-resending', async () => {
    const dto = getUserDto();
    const sendEmailMock = jest
      .spyOn(nodemailerService, 'sendEmail')
      .mockResolvedValue(true);

    await request(app)
      .post(registrationPath)
      .send(dto)
      .expect(HttpStatus.NoContent);

    const firstCode = sendEmailMock.mock.calls[0][1];

    await request(app)
      .post(resendingPath)
      .send({ email: dto.email })
      .expect(HttpStatus.NoContent);

    expect(sendEmailMock).toHaveBeenCalledTimes(2);
    const secondCode = sendEmailMock.mock.calls[1][1];
    expect(secondCode).not.toBe(firstCode);

    await request(app)
      .post(confirmationPath)
      .send({ code: firstCode })
      .expect(HttpStatus.BadRequest);

    await request(app)
      .post(confirmationPath)
      .send({ code: secondCode })
      .expect(HttpStatus.NoContent);
  });

  it('❌ should return 400 when resending for confirmed or unknown email; POST /api/auth/registration-email-resending', async () => {
    const dto = getUserDto();
    await createUser(app, dto);

    const confirmed = await request(app)
      .post(resendingPath)
      .send({ email: dto.email })
      .expect(HttpStatus.BadRequest);

    expect(confirmed.body.errorsMessages).toEqual([
      { field: 'email', message: expect.any(String) },
    ]);

    const unknown = await request(app)
      .post(resendingPath)
      .send({ email: 'missing@example.dev' })
      .expect(HttpStatus.BadRequest);

    expect(unknown.body.errorsMessages).toEqual([
      { field: 'email', message: expect.any(String) },
    ]);
  });

  it('✅ should issue refresh cookie, rotate it and logout; POST /api/auth/refresh-token, /logout', async () => {
    const dto = getUserDto();
    await createUser(app, dto);

    const loginResponse = await request(app)
      .post(loginPath)
      .send({ loginOrEmail: dto.login, password: dto.password })
      .expect(HttpStatus.Ok);

    expect(loginResponse.body.accessToken).toEqual(expect.any(String));
    const firstCookie = readRefreshCookie(loginResponse.headers['set-cookie']);
    if (!firstCookie) {
      throw new Error('refreshToken cookie is missing after login');
    }

    const refreshResponse = await request(app)
      .post(`${AUTH_PATH}/refresh-token`)
      .set('Cookie', firstCookie)
      .expect(HttpStatus.Ok);

    expect(refreshResponse.body.accessToken).toEqual(expect.any(String));
    const secondCookie = readRefreshCookie(
      refreshResponse.headers['set-cookie'],
    );
    if (!secondCookie) {
      throw new Error('refreshToken cookie is missing after refresh');
    }
    expect(secondCookie).not.toBe(firstCookie);

    await request(app)
      .post(`${AUTH_PATH}/refresh-token`)
      .set('Cookie', firstCookie)
      .expect(HttpStatus.Unauthorized);

    await request(app)
      .post(`${AUTH_PATH}/logout`)
      .set('Cookie', secondCookie)
      .expect(HttpStatus.NoContent);

    await request(app)
      .post(`${AUTH_PATH}/refresh-token`)
      .set('Cookie', secondCookie)
      .expect(HttpStatus.Unauthorized);
  });
});

function readRefreshCookie(
  setCookie: string | string[] | undefined,
): string | undefined {
  const cookies = Array.isArray(setCookie)
    ? setCookie
    : setCookie
      ? [setCookie]
      : [];
  const line = cookies.find((cookie) => cookie.startsWith('refreshToken='));
  return line?.split(';')[0];
}
