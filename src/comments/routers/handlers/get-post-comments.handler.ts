import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/exceptions/errors.handler';
import { mapToListPaginatedOutput } from '../../../core/mapper/map-to-list-paginated-output.util';
import { HttpStatus } from '../../../core/types/http-statuses';
import { CommentQueryInput } from '../../dto/comment-query.input';
import { TCommentOutputDto } from '../../dto/comment.output.dto';
import { commentsService } from '../../service/comments.service';

export async function getPostCommentsHandler(
  req: Request<{ id: string }, {}, {}, CommentQueryInput>,
  res: Response,
): Promise<void> {
  try {
    const queryInput = req.query;
    const { comments, totalCount } = await commentsService.findManyByPostId(
      req.params.id,
      queryInput,
    );
    const commentsOutput = mapToListPaginatedOutput<TCommentOutputDto>({
      pageNumber: queryInput.pageNumber,
      pageSize: queryInput.pageSize,
      totalCount,
      items: comments,
    });
    res.status(HttpStatus.Ok).send(commentsOutput);
  } catch (error) {
    errorsHandler(error, res);
  }
}
