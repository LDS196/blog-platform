import { ForbiddenException } from '../../core/exceptions/forbidden.exception';
import { NotFoundException } from '../../core/exceptions/not-found.exception';
import { UnauthorizedException } from '../../core/exceptions/unauthorized.exception';
import { postsRepository } from '../../posts/repositories/posts.repository';
import { usersRepository } from '../../users/repositories/users.repository';
import { CommentQueryInput } from '../dto/comment-query.input';
import { TCommentOutputDto } from '../dto/comment.output.dto';
import { commentsRepository } from '../repositories/comments.repository';
import { mapToCommentOutput } from '../routers/mappers/map-comment-to-output';
import { TComment } from '../types/comment';

function assertOwner(comment: TComment, userId: string): void {
  if (comment.commentatorInfo.userId !== userId) {
    throw new ForbiddenException();
  }
}

export const commentsService = {
  async findById(id: string): Promise<TCommentOutputDto> {
    const comment = await commentsRepository.findById(id);
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }
    return mapToCommentOutput(comment);
  },
  async findManyByPostId(
    postId: string,
    queryInput: CommentQueryInput,
  ): Promise<{ comments: TCommentOutputDto[]; totalCount: number }> {
    const post = await postsRepository.findById(postId);
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const { comments, totalCount } = await commentsRepository.findManyByPostId(
      postId,
      queryInput,
    );
    return { comments: comments.map(mapToCommentOutput), totalCount };
  },
  async create(
    postId: string,
    userId: string,
    content: string,
  ): Promise<TCommentOutputDto> {
    const post = await postsRepository.findById(postId);
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const user = await usersRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedException();
    }

    const createdComment = await commentsRepository.create({
      content,
      postId,
      commentatorInfo: {
        userId,
        userLogin: user.login,
      },
      createdAt: new Date().toISOString(),
    });

    return mapToCommentOutput(createdComment);
  },
  async update(id: string, userId: string, content: string): Promise<void> {
    const comment = await commentsRepository.findById(id);
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }
    assertOwner(comment, userId);

    const isUpdated = await commentsRepository.updateContent(id, content);
    if (!isUpdated) {
      throw new NotFoundException('Comment not found');
    }
  },
  async delete(id: string, userId: string): Promise<void> {
    const comment = await commentsRepository.findById(id);
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }
    assertOwner(comment, userId);

    const isDeleted = await commentsRepository.delete(id);
    if (!isDeleted) {
      throw new NotFoundException('Comment not found');
    }
  },
};
