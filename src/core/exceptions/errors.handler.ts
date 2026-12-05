import { Response } from 'express';
import { NotFoundException } from './not-found.exception';
import { HttpStatus } from '../types/http-statuses';
import { createErrorMessages } from '../middlewares/validation/input-validation-result.middleware';
import { DomainException } from './domain.exception';
import { BadRequestException } from './bad-request.exception';
import { UnauthorizedException } from './unauthorized.exception';
import { ForbiddenException } from './forbidden.exception';

// Единая точка обработки исключений для подхода "через throw" (модуль drivers).
// Превращает кастомные исключения в HTTP-ответ в формате JSON:API-ошибок.
export function errorsHandler(error: unknown, res: Response): void {
  if (error instanceof UnauthorizedException) {
    res.sendStatus(HttpStatus.Unauthorized);
    return;
  }

  if (error instanceof ForbiddenException) {
    res.sendStatus(HttpStatus.Forbidden);
    return;
  }

  if (error instanceof BadRequestException) {
    res.status(HttpStatus.BadRequest).send(
      createErrorMessages([
        {
          field: error.field,
          message: error.message,
        },
      ]),
    );

    return;
  }

  if (error instanceof NotFoundException) {
    const httpStatus = HttpStatus.NotFound;

    res.status(httpStatus).send(
      createErrorMessages([
        {
          field: error.field,
          message: error.message,
        },
      ]),
    );

    return;
  }

  if (error instanceof DomainException) {
    const httpStatus = HttpStatus.UnprocessableEntity;

    res.status(httpStatus).send(
      createErrorMessages([
        {
          field: '',
          message: error.message,
        },
      ]),
    );

    return;
  }

  // Непредвиденная ошибка — 500 (обязательно завершаем ответ, иначе запрос повиснет).
  console.error(error);
  res.status(HttpStatus.InternalServerError).send(
    createErrorMessages([
      {
        field: '',
        message: 'Internal server error',
      },
    ]),
  );
}
