import { Response } from 'express';
import { errorsHandler } from '../../../core/exceptions/errors.handler';
import { RequestWithUserId } from '../../../core/types/express';
import { HttpStatus } from '../../../core/types/http-statuses';
import { IdType } from '../../../core/types/id';
import { TCommentInputDto } from '../../dto/comment.input.dto';
import { commentsService } from '../../service/comments.service';

export async function updateCommentHandler(
  req: RequestWithUserId<IdType> & {
    params: { id: string };
    body: TCommentInputDto;
  },
  res: Response,
): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.sendStatus(HttpStatus.Unauthorized);
      return;
    }

    await commentsService.update(req.params.id, userId, req.body.content);
    res.sendStatus(HttpStatus.NoContent);
  } catch (error) {
    errorsHandler(error, res);
  }
}
