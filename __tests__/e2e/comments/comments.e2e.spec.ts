import request from 'supertest';
import express from 'express';
import { setupApp } from '../../../src/setup-app';
import { COMMENTS_PATH } from '../../../src/comments/constants/comments.paths';
import { HttpStatus } from '../../../src/core/types/http-statuses';
import { POSTS_PATH } from '../../../src/posts/constants/posts.paths';
import { loginUser } from '../../utils/auth/login-user';
import { createBlog } from '../../utils/blogs/create-blog';
import { clearDb } from '../../utils/clear-db';
import { createComment } from '../../utils/comments/create-comment';
import { getCommentDto } from '../../utils/comments/get-comment-dto';
import { createPost } from '../../utils/posts/create-post';
import { createUser } from '../../utils/users/create-user';
import { getUserDto } from '../../utils/users/get-user-dto';

const MISSING_ID = '507f1f77bcf86cd799439011';

describe('Comments API', () => {
  const app = express();
  setupApp(app);

  beforeEach(async () => {
    await clearDb(app);
  });

  it('✅ should create and list comments for post; POST/GET /api/posts/:id/comments', async () => {
    const userDto = getUserDto();
    const user = await createUser(app, userDto);
    const accessToken = await loginUser(app, userDto.login, userDto.password);
    const blog = await createBlog(app);
    const post = await createPost(app, blog.id);
    const commentDto = getCommentDto();

    const createdComment = await createComment(
      app,
      post.id,
      accessToken,
      commentDto,
    );

    expect(createdComment).toEqual({
      id: expect.any(String),
      content: commentDto.content,
      commentatorInfo: {
        userId: user.id,
        userLogin: user.login,
      },
      createdAt: expect.any(String),
    });

    const listResponse = await request(app)
      .get(`${POSTS_PATH}/${post.id}/comments`)
      .expect(HttpStatus.Ok);

    expect(listResponse.body).toEqual({
      pagesCount: 1,
      page: 1,
      pageSize: 10,
      totalCount: 1,
      items: [createdComment],
    });
  });

  it('✅ should get, update and delete own comment; /api/comments/:id', async () => {
    const userDto = getUserDto();
    await createUser(app, userDto);
    const accessToken = await loginUser(app, userDto.login, userDto.password);
    const blog = await createBlog(app);
    const post = await createPost(app, blog.id);
    const createdComment = await createComment(app, post.id, accessToken);
    const updatedContent = 'This comment was updated successfully.';

    const getResponse = await request(app)
      .get(`${COMMENTS_PATH}/${createdComment.id}`)
      .expect(HttpStatus.Ok);

    expect(getResponse.body).toEqual(createdComment);

    await request(app)
      .put(`${COMMENTS_PATH}/${createdComment.id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ content: updatedContent })
      .expect(HttpStatus.NoContent);

    const afterUpdate = await request(app)
      .get(`${COMMENTS_PATH}/${createdComment.id}`)
      .expect(HttpStatus.Ok);

    expect(afterUpdate.body.content).toBe(updatedContent);

    await request(app)
      .delete(`${COMMENTS_PATH}/${createdComment.id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(HttpStatus.NoContent);

    await request(app)
      .get(`${COMMENTS_PATH}/${createdComment.id}`)
      .expect(HttpStatus.NotFound);
  });

  it('❌ should return 401 without token; POST /api/posts/:id/comments', async () => {
    const blog = await createBlog(app);
    const post = await createPost(app, blog.id);

    await request(app)
      .post(`${POSTS_PATH}/${post.id}/comments`)
      .send(getCommentDto())
      .expect(HttpStatus.Unauthorized);
  });

  it('❌ should return 400 when content is invalid; POST /api/posts/:id/comments', async () => {
    const userDto = getUserDto();
    await createUser(app, userDto);
    const accessToken = await loginUser(app, userDto.login, userDto.password);
    const blog = await createBlog(app);
    const post = await createPost(app, blog.id);

    await request(app)
      .post(`${POSTS_PATH}/${post.id}/comments`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ content: 'too short' })
      .expect(HttpStatus.BadRequest);
  });

  it('❌ should return 400 when PUT comment body is invalid; PUT /api/comments/:id', async () => {
    const userDto = getUserDto();
    await createUser(app, userDto);
    const accessToken = await loginUser(app, userDto.login, userDto.password);
    const blog = await createBlog(app);
    const post = await createPost(app, blog.id);
    const createdComment = await createComment(app, post.id, accessToken);

    const response = await request(app)
      .put(`${COMMENTS_PATH}/${createdComment.id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ content: 'short' })
      .expect(HttpStatus.BadRequest);

    expect(response.body.errorsMessages).toEqual([
      { field: 'content', message: expect.any(String) },
    ]);
  });

  it('❌ should return 404 when post is missing; comments by post', async () => {
    const userDto = getUserDto();
    await createUser(app, userDto);
    const accessToken = await loginUser(app, userDto.login, userDto.password);

    await request(app)
      .post(`${POSTS_PATH}/${MISSING_ID}/comments`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send(getCommentDto())
      .expect(HttpStatus.NotFound);

    await request(app)
      .get(`${POSTS_PATH}/${MISSING_ID}/comments`)
      .expect(HttpStatus.NotFound);
  });

  it('❌ should return 403 when another user updates or deletes comment', async () => {
    const ownerDto = getUserDto();
    await createUser(app, ownerDto);
    const ownerToken = await loginUser(app, ownerDto.login, ownerDto.password);

    const otherDto = getUserDto();
    await createUser(app, otherDto);
    const otherToken = await loginUser(app, otherDto.login, otherDto.password);

    const blog = await createBlog(app);
    const post = await createPost(app, blog.id);
    const createdComment = await createComment(app, post.id, ownerToken);

    await request(app)
      .put(`${COMMENTS_PATH}/${createdComment.id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send(getCommentDto('Another valid comment content.'))
      .expect(HttpStatus.Forbidden);

    await request(app)
      .delete(`${COMMENTS_PATH}/${createdComment.id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(HttpStatus.Forbidden);
  });

  it('❌ should return 404 for missing comment; GET/PUT/DELETE /api/comments/:id', async () => {
    const userDto = getUserDto();
    await createUser(app, userDto);
    const accessToken = await loginUser(app, userDto.login, userDto.password);

    await request(app)
      .get(`${COMMENTS_PATH}/${MISSING_ID}`)
      .expect(HttpStatus.NotFound);

    await request(app)
      .put(`${COMMENTS_PATH}/${MISSING_ID}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send(getCommentDto())
      .expect(HttpStatus.NotFound);

    await request(app)
      .delete(`${COMMENTS_PATH}/${MISSING_ID}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(HttpStatus.NotFound);
  });

  it('❌ should return 401 for PUT/DELETE without token', async () => {
    const userDto = getUserDto();
    await createUser(app, userDto);
    const accessToken = await loginUser(app, userDto.login, userDto.password);
    const blog = await createBlog(app);
    const post = await createPost(app, blog.id);
    const createdComment = await createComment(app, post.id, accessToken);

    await request(app)
      .put(`${COMMENTS_PATH}/${createdComment.id}`)
      .send(getCommentDto())
      .expect(HttpStatus.Unauthorized);

    await request(app)
      .delete(`${COMMENTS_PATH}/${createdComment.id}`)
      .expect(HttpStatus.Unauthorized);
  });
});
