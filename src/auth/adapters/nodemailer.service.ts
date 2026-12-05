import dns from 'node:dns';
import nodemailer from 'nodemailer';

dns.setDefaultResultOrder('ipv4first');

function mailAuth() {
  const user = process.env.EMAIL;
  const pass = process.env.EMAIL_PASS?.replace(/\s/g, '');
  return { user, pass };
}

function createTransporter() {
  const auth = mailAuth();

  // Render часто режет/вешает smtp.gmail.com:465 (TLS). Локально 465 живой,
  // с Render стабильнее STARTTLS 587.
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    requireTLS: true,
    auth: {
      user: auth.user,
      pass: auth.pass,
    },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 8000,
  });
}

export const nodemailerService = {
  async sendEmail(
    email: string,
    code: string,
    template: (code: string) => string,
  ): Promise<boolean> {
    const { user, pass } = mailAuth();
    if (!user || !pass) {
      throw new Error('EMAIL or EMAIL_PASS is not set');
    }

    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: `"Blog Platform" <${user}>`,
      to: email,
      subject: 'Your code is here',
      html: template(code),
      text: `https://somesite.com/confirm-email?code=${code}`,
    });

    return !!info;
  },
};
