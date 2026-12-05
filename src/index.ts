import dns from 'node:dns';
import express from 'express';
import { setupApp } from './setup-app';
import { runDB } from './db/mongo.db';

dns.setDefaultResultOrder('ipv4first');

const app = express();
setupApp(app);
runDB(process.env.DB_URL, process.env.DB_NAME);

export default app;

if (!process.env.VERCEL) {
  const PORT = process.env.PORT;
  const server = app.listen(PORT, () => {
    console.log(`Example app listening on port ${PORT}`);
    console.log(
      `Mail env: EMAIL=${process.env.EMAIL ? 'set' : 'missing'} EMAIL_PASS=${process.env.EMAIL_PASS ? 'set' : 'missing'}`,
    );
  });
}
