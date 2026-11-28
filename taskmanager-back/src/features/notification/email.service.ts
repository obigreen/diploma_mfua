import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class EmailService {
  constructor(private mailerService: MailerService) {}

  async sendConfirmationEmail(email: string, code: string): Promise<void> {
    // в тестовом режиме не отправляем письмо на почту
    if (process.env.NODE_ENV === 'testing') return;

    const confirmationLink = `https://some.com?code=${code}`;

    await this.mailerService.sendMail({
      to: email,
      subject: 'Confirm your registration',
      text: `Please confirm your registration via this link: ${confirmationLink}`,
      html: `<p>Please confirm your registration by clicking the link below:</p>
             <a href="${confirmationLink}">${confirmationLink}</a>`
    });
  }

  async sendPasswordRecoveryEmail(email: string, recoveryCode: string): Promise<void> {
    const recoveryLink = `https://some.com/recovery?code=${recoveryCode}`;

    await this.mailerService.sendMail({
      to: email,
      subject: 'Password Recovery',
      text: `To reset your password, click the link: ${recoveryLink}`,
      html: `<p>To reset your password, click the link below:</p>
             <a href="${recoveryLink}">${recoveryLink}</a>`
    });
  }
}
