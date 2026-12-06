import { config } from 'dotenv';

config();

export const appConfig = {
  PORT: process.env.PORT,
  DB_URL: process.env.DB_URL as string,
  DB_NAME: process.env.DB_NAME as string,
  AC_SECRET: process.env.AC_SECRET as string,
  AC_TIME: Number(process.env.AC_TIME),
  RT_SECRET: process.env.RT_SECRET as string,
  RT_TIME: Number(process.env.RT_TIME),
  EMAIL: process.env.EMAIL as string,
  EMAIL_PASS: process.env.EMAIL_PASS as string,
};
