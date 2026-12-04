// Нет прав на ресурс. errorsHandler отдаёт 403 без тела.
export class ForbiddenException extends Error {
  constructor() {
    super('Forbidden');
  }
}
