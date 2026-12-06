import { Collection, Db } from 'mongodb';
import { TSession } from '../auth/types/session';
import { TBlog } from '../blogs/types/blog';
import { TComment } from '../comments/types/comment';
import { TPost } from '../posts/types/post';
import { TUser } from '../users/types/user';

export const BLOGS_COLLECTION_NAME = 'blogs';
export const POSTS_COLLECTION_NAME = 'posts';
export const USERS_COLLECTION_NAME = 'users';
export const COMMENTS_COLLECTION_NAME = 'comments';
export const SESSIONS_COLLECTION_NAME = 'sessions';

export let blogsCollection: Collection<TBlog>;
export let postsCollection: Collection<TPost>;
export let usersCollection: Collection<TUser>;
export let commentsCollection: Collection<TComment>;
export let sessionsCollection: Collection<TSession>;

export function initCollections(db: Db): void {
  blogsCollection = db.collection<TBlog>(BLOGS_COLLECTION_NAME);
  postsCollection = db.collection<TPost>(POSTS_COLLECTION_NAME);
  usersCollection = db.collection<TUser>(USERS_COLLECTION_NAME);
  commentsCollection = db.collection<TComment>(COMMENTS_COLLECTION_NAME);
  sessionsCollection = db.collection<TSession>(SESSIONS_COLLECTION_NAME);
}
