import nodemailer from 'nodemailer';
import { appConfig } from '../../core/config/config';

function createTransporter() {
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: appConfig.EMAIL,
      pass: appConfig.EMAIL_PASS,
    },
    connectionTimeout: 4000,
    greetingTimeout: 4000,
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
    });

    return !!info;
  },
};
