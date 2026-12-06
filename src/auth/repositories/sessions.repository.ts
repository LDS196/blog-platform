import { sessionsCollection } from '../../db/collections';
import { TSession } from '../types/session';

export const sessionsRepository = {
  async create(session: TSession): Promise<void> {
    await sessionsCollection.insertOne(session);
  },

  async findByDeviceAndJti(
    deviceId: string,
    jti: string,
  ): Promise<TSession | null> {
    return sessionsCollection.findOne({ deviceId, jti });
  },

  async updateCurrent(
    deviceId: string,
    previousJti: string,
    next: Pick<TSession, 'jti' | 'issuedAt' | 'expiresAt' | 'ip' | 'title'>,
  ): Promise<boolean> {
    const result = await sessionsCollection.updateOne(
      { deviceId, jti: previousJti },
      { $set: next },
    );
    return result.matchedCount > 0;
  },

  async deleteByDeviceAndJti(deviceId: string, jti: string): Promise<boolean> {
    const result = await sessionsCollection.deleteOne({
      deviceId,
      jti,
    });
    return result.deletedCount > 0;
  },
};
