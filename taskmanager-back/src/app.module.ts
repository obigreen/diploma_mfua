import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { UserAccountModule } from './features/user-account/user-account.module';
import process from 'process';
import { User } from './features/user-account/domain/user';
import { NotificationModule } from './features/notification/notification.module';
import { EmailConfirmation } from './features/user-account/domain/email-confirmation';
import { Role } from './features/user-account/domain/role';
import { Device } from './features/user-account/domain/device';
import { BoardModule } from './features/board/board.module';
import { Board } from './features/board/domain/board';
import { BoardMember } from './features/board/domain/board-member';
import { BoardColumn } from './features/board/domain/board-column';
import { BoardCard } from './features/board/domain/board-card';
import { BoardCardMember } from './features/board/domain/board-card-member';
import { CoreModule } from './core/core.module';
import { InviteLink } from './features/board/domain/invite-link';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.${process.env.NODE_ENV}.env`
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.POSTGRES_HOST,
      port: +process.env.POSTGRES_PORT,
      username: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      database: process.env.POSTGRES_DB,
      entities: [
        User,
        EmailConfirmation,
        Role,
        Device,
        Board,
        BoardMember,
        BoardColumn,
        BoardCard,
        BoardCardMember,
        InviteLink,
      ],
      autoLoadEntities: true,
      synchronize: true
    }),
    TypeOrmModule.forFeature([
      User,
      EmailConfirmation,
      Role,
      Device,
      Board,
      BoardMember,
      BoardColumn,
      BoardCard,
      BoardCardMember,
      InviteLink
    ]),
    UserAccountModule,
    NotificationModule,
    BoardModule,
    CoreModule,
  ],
})
export class AppModule {}
