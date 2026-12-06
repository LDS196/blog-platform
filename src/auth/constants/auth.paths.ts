export const AUTH_PATH = '/api/auth';

export const AUTH_ROUTES = {
  LOGIN: '/login',
  REFRESH_TOKEN: '/refresh-token',
  LOGOUT: '/logout',
  ME: '/me',
  REGISTRATION: '/registration',
  REGISTRATION_CONFIRMATION: '/registration-confirmation',
  REGISTRATION_EMAIL_RESENDING: '/registration-email-resending',
} as const;
