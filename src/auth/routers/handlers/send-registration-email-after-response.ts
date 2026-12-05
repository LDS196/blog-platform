import { Response } from 'express';
import { HttpStatus } from '../../../core/types/http-statuses';

export async function sendRegistrationEmailAfterResponse(
  res: Response,
  sendEmail: () => Promise<void>,
): Promise<void> {
  res.sendStatus(HttpStatus.NoContent);

  const task = sendEmail().catch((error) => {
    console.error('Failed to send registration email', error);
  });

  // В тестах ждём отправку, чтобы spy успел зафиксировать вызов.
  // На Render не ждём: иначе HTTP-клиент чекера держит соединение, пока Gmail не ответит, и падает по 6s timeout.
  if (process.env.JEST_WORKER_ID) {
    await task;
  }
}
