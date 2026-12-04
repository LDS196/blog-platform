import { WithId } from 'mongodb';
import { TCommentOutputDto } from '../../dto/comment.output.dto';
import { TComment } from '../../types/comment';

export function mapToCommentOutput(
  comment: WithId<TComment>,
): TCommentOutputDto {
  return {
    id: comment._id.toString(),
    content: comment.content,
    commentatorInfo: comment.commentatorInfo,
    createdAt: comment.createdAt,
  };
}
