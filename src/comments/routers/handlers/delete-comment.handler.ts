import { Response } from 'express';
import { errorsHandler } from '../../../core/exceptions/errors.handler';
import { HttpStatus } from '../../../core/types/http-statuses';
import { IdType } from '../../../core/types/id';
import { RequestWithUserId } from '../../../core/types/express';
import { commentsService } from '../../service/comments.service';

export async function deleteCommentHandler(
  req: RequestWithUserId<IdType> & { params: { id: string } },
  res: Response,
): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.sendStatus(HttpStatus.Unauthorized);
      return;
    }

    await commentsService.delete(req.params.id, userId);
    res.sendStatus(HttpStatus.NoContent);
  } catch (error) {
    errorsHandler(error, res);
  }
}
