// src/api/auth/mailer.service.ts
import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailerService {
  private readonly logger = new Logger(MailerService.name);
  private transporter: nodemailer.Transporter;

  constructor() {
    // Gmail
    this.transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST || 'smtp.gmail.com',
      port: Number(process.env.MAIL_PORT ?? 587),
      secure: false, 
      auth: {
        user: process.env.EMAIL,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  async send(opts: { to: string; subject: string; html: string }) {
    const from = process.env.MAIL_FROM ?? process.env.EMAIL ?? 'no-reply@example.com';
    this.logger.log(`Enviando e-mail para ${opts.to} | assunto="${opts.subject}"`);

    const info = await this.transporter.sendMail({ from, ...opts });
    this.logger.debug(`E-mail enviado: messageId=${info.messageId}`);
    return info;
  }
}
