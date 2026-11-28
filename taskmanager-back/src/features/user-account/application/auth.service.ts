import { Injectable } from '@nestjs/common';
import { UserRepository } from '../infrastructure/user.repository';
import { CryptoService } from '../../../utils/crypto.service';
import { EmailService } from '../../notification/email.service';
import { User } from '../domain/user';
import { EmailConfirmationService } from './email-confirmation.service';
import { JwtTokenService } from '../../../utils/jwt-token.service';
import { UserService } from './user.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly cryptoService: CryptoService,
    private readonly emailService: EmailService,
    private readonly emailConfirmationService: EmailConfirmationService,
    private readonly jwtTokenService: JwtTokenService
  ) {}

  async register(userId: number): Promise<void> {
    const user: User = await this.userService.doesExist(userId);
    const confirmationCode: string = await this.emailConfirmationService.createConfirmationCode(user);
    return await this.emailService.sendConfirmationEmail(user.email, confirmationCode);
  }
  createTokens(user: User, deviceId): { accessToken: string; refreshToken: string } {
    const accessToken: string = this.jwtTokenService.createAccessToken(user.id, user.username, user.role.name);
    const refreshToken: string = this.jwtTokenService.createRefreshToken(user.id, user.username, deviceId);

    return { accessToken, refreshToken };
  }
}
