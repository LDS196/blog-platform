import { Response } from 'express';
import { errorsHandler } from '../../../core/exceptions/errors.handler';
import { HttpStatus } from '../../../core/types/http-statuses';
import { IdType } from '../../../core/types/id';
import { RequestWithUserId } from '../../../core/types/express';
import { TCommentInputDto } from '../../dto/comment.input.dto';
import { commentsService } from '../../service/comments.service';

export async function createPostCommentHandler(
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

    const createdComment = await commentsService.create(
      req.params.id,
      userId,
      req.body.content,
    );
    res.status(HttpStatus.Created).send(createdComment);
  } catch (error) {
    errorsHandler(error, res);
  }
}
