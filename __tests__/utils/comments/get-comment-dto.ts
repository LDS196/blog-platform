import { TCommentInputDto } from '../../../src/comments/dto/comment.input.dto';

export function getCommentDto(
  content = 'This is a valid comment text.',
): TCommentInputDto {
  return { content };
}
