export type TEmailConfirmation = {
  confirmationCode: string;
  expirationDate: Date;
  isConfirmed: boolean;
};

export type TUser = {
  login: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  emailConfirmation: TEmailConfirmation;
};

const CONFIRMATION_TTL_MS = 24 * 60 * 60 * 1000;

export function createEmailConfirmation(
  isConfirmed: boolean,
): TEmailConfirmation {
  return {
    confirmationCode: crypto.randomUUID(),
    expirationDate: new Date(Date.now() + CONFIRMATION_TTL_MS),
    isConfirmed,
  };
}
