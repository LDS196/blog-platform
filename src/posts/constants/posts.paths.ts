export const POSTS_PATH = '/api/posts';

export const POSTS_ROUTES = {
  ROOT: '',
  COMMENTS: '/:id/comments',
  BY_ID: '/:id',
} as const;
