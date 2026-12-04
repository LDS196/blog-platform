import request from 'supertest';
import { Express } from 'express';
import { TCommentInputDto } from '../../../src/comments/dto/comment.input.dto';
import { TCommentOutputDto } from '../../../src/comments/dto/comment.output.dto';
import { HttpStatus } from '../../../src/core/types/http-statuses';
import { POSTS_PATH } from '../../../src/posts/constants/posts.paths';
import { getCommentDto } from './get-comment-dto';

export async function createComment(
  app: Express,
  postId: string,
  accessToken: string,
  commentDto?: Partial<TCommentInputDto>,
): Promise<TCommentOutputDto> {
  const body: TCommentInputDto = { ...getCommentDto(), ...commentDto };

  const response = await request(app)
    .post(`${POSTS_PATH}/${postId}/comments`)
    .set('Authorization', `Bearer ${accessToken}`)
    .send(body)
    .expect(HttpStatus.Created);

  return response.body;
}
