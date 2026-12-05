import bcrypt from 'bcrypt';

// Валидный hash, чтобы compare отработал и когда пользователя нет.
const DUMMY_PASSWORD_HASH =
  '$2b$10$fTnzX8iy6C17vszSEIW5TuyiHR/Ab0ZFATX5b1HM58RUKE/GvYPEG';

export const bcryptService = {
  async generateHash(password: string) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  },

  async checkPassword(password: string, hash: string) {
    return bcrypt.compare(password, hash);
  },

  dummyPasswordHash(): string {
    return DUMMY_PASSWORD_HASH;
  },
};
