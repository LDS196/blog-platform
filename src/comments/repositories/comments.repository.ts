import { WithId } from 'mongodb';
import { toObjectId } from '../../core/utils/to-objectId';
import { commentsCollection } from '../../db/collections';
import { CommentQueryInput } from '../dto/comment-query.input';
import { TComment } from '../types/comment';

export const commentsRepository = {
  findById: async (id: string): Promise<WithId<TComment> | null> => {
    const objectId = toObjectId(id);
    if (!objectId) {
      return null;
    }
    return commentsCollection.findOne({ _id: objectId });
  },
  findManyByPostId: async (
    postId: string,
    queryInput: CommentQueryInput,
  ): Promise<{ comments: WithId<TComment>[]; totalCount: number }> => {
    const { pageNumber, pageSize, sortBy, sortDirection } = queryInput;
    const filter = { postId };
    const skip = (pageNumber - 1) * pageSize;
    const sort = { [sortBy]: sortDirection };
    const comments = await commentsCollection
      .find(filter)
      .sort(sort)
      .skip(skip)
      .limit(pageSize)
      .toArray();
    const totalCount = await commentsCollection.countDocuments(filter);
    return { comments, totalCount };
  },
  create: async (comment: TComment): Promise<WithId<TComment>> => {
    const result = await commentsCollection.insertOne(comment);
    return {
      _id: result.insertedId,
      ...comment,
    };
  },
  updateContent: async (id: string, content: string): Promise<boolean> => {
    const objectId = toObjectId(id);
    if (!objectId) {
      return false;
    }
    const result = await commentsCollection.updateOne(
      { _id: objectId },
      { $set: { content } },
    );
    return result.matchedCount > 0;
  },
  delete: async (id: string): Promise<boolean> => {
    const objectId = toObjectId(id);
    if (!objectId) {
      return false;
    }
    const result = await commentsCollection.deleteOne({ _id: objectId });
    return result.deletedCount > 0;
  },
};
