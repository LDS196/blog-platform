import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/exceptions/errors.handler';
import { HttpStatus } from '../../../core/types/http-statuses';
import { commentsService } from '../../service/comments.service';

export async function getCommentHandler(
  req: Request<{ id: string }>,
  res: Response,
): Promise<void> {
  try {
    const comment = await commentsService.findById(req.params.id);
    res.status(HttpStatus.Ok).send(comment);
  } catch (error) {
    errorsHandler(error, res);
  }
}
