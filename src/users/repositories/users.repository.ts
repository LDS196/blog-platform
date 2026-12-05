import { WithId } from 'mongodb';
import { toObjectId } from '../../core/utils/to-objectId';
import { usersCollection } from '../../db/collections';
import { TEmailConfirmation, TUser } from '../types/user';
import { UserQueryInput } from '../dto/user-query.input';
import { UserSortField } from '../dto/user-sort-field';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsTerm(value: string) {
  return {
    $regex: escapeRegex(value),
    $options: 'i' as const,
  };
}

export const usersRepository = {
  findById: async (id: string): Promise<WithId<TUser> | null> => {
    const objectId = toObjectId(id);
    if (!objectId) {
      return null;
    }
    return usersCollection.findOne({ _id: objectId });
  },
  findMany: async (
    query: UserQueryInput,
  ): Promise<{
    items: WithId<TUser>[];
    totalCount: number;
  }> => {
    const {
      pageNumber,
      pageSize,
      sortBy,
      sortDirection,
      searchLoginTerm,
      searchEmailTerm,
    } = query;
    const orFilters = [];

    if (typeof searchLoginTerm === 'string' && searchLoginTerm !== '') {
      orFilters.push({ login: containsTerm(searchLoginTerm) });
    }

    if (typeof searchEmailTerm === 'string' && searchEmailTerm !== '') {
      orFilters.push({ email: containsTerm(searchEmailTerm) });
    }

    const filter = orFilters.length > 0 ? { $or: orFilters } : {};
    const skip = (pageNumber - 1) * pageSize;
    const sortField = sortBy;
    const sort = { [sortField]: sortDirection };

    const users = await usersCollection
      .find(filter)
      .sort(sort)
      .skip(skip)
      .limit(pageSize)
      .toArray();
    const totalCount = await usersCollection.countDocuments(filter);
    return { items: users, totalCount };
  },
  findByLogin: async (login: string): Promise<WithId<TUser> | null> => {
    return usersCollection.findOne({ login });
  },
  findByEmail: async (email: string): Promise<WithId<TUser> | null> => {
    return usersCollection.findOne({ email });
  },
  findByLoginOrEmail: async (
    loginOrEmail: string,
  ): Promise<WithId<TUser> | null> => {
    return usersCollection.findOne({
      $or: [{ login: loginOrEmail }, { email: loginOrEmail }],
    });
  },
  findByConfirmationCode: async (
    code: string,
  ): Promise<WithId<TUser> | null> => {
    return usersCollection.findOne({
      'emailConfirmation.confirmationCode': code,
    });
  },
  create: async (user: TUser): Promise<WithId<TUser>> => {
    const result = await usersCollection.insertOne(user);
    return {
      _id: result.insertedId,
      ...user,
    };
  },
  confirmEmail: async (id: string): Promise<boolean> => {
    const objectId = toObjectId(id);
    if (!objectId) {
      return false;
    }
    const result = await usersCollection.updateOne(
      { _id: objectId },
      { $set: { 'emailConfirmation.isConfirmed': true } },
    );
    return result.modifiedCount > 0;
  },
  updateEmailConfirmation: async (
    id: string,
    emailConfirmation: TEmailConfirmation,
  ): Promise<boolean> => {
    const objectId = toObjectId(id);
    if (!objectId) {
      return false;
    }
    const result = await usersCollection.updateOne(
      { _id: objectId },
      { $set: { emailConfirmation } },
    );
    return result.modifiedCount > 0;
  },
  delete: async (id: string): Promise<boolean> => {
    const objectId = toObjectId(id);
    if (!objectId) {
      return false;
    }
    const result = await usersCollection.deleteOne({ _id: objectId });
    return result.deletedCount > 0;
  },
};
