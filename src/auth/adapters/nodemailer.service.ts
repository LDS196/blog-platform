import dns from 'node:dns';
import nodemailer from 'nodemailer';
import { appConfig } from '../../core/config/config';

dns.setDefaultResultOrder('ipv4first');

function createTransporter() {
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: appConfig.EMAIL,
      pass: appConfig.EMAIL_PASS?.replace(/\s/g, ''),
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
    if (!appConfig.EMAIL || !appConfig.EMAIL_PASS) {
      throw new Error('EMAIL or EMAIL_PASS is not set');
    }

    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: `"Blog Platform" <${appConfig.EMAIL}>`,
      to: email,
      subject: 'Your code is here',
      html: template(code),
      text: `https://somesite.com/confirm-email?code=${code}`,
    });

    return !!info;
  },
};
