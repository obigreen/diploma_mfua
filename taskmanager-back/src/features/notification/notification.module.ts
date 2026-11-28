import { Module } from '@nestjs/common';
import { EmailService } from './email.service';
import { MailerModule } from '@nestjs-modules/mailer';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        transport: {
          host: config.get<string>('MAIL_HOST'),
          port: config.get<number>('MAIL_PORT'),
          secure: true,
          auth: {
            user: config.get<string>('EMAIL'),
            pass: config.get<string>('EMAIL_PASS')
          }
        },
        defaults: {
          from: `"Nest App" <${config.get<string>('EMAIL')}>`
        }
      })
    })
  ],
  providers: [EmailService],
  exports: [EmailService]
})
export class NotificationModule {}
