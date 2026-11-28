import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { AuthService } from '../../auth.service';
import { UserService } from '../../user.service';
import { DeviceService } from '../../device.service';
import { JwtTokenService } from '../../../../../utils/jwt-token.service';
import { User } from '../../../domain/user';
import { Device } from '../../../domain/device';
import { LoginUserDto } from '../../../api/input-dto/login-user.dto';

export class LoginUserCommand {
  constructor(
    public readonly dto: LoginUserDto,
    public readonly ip: string,
    public readonly name: string
  ) {}
}

@CommandHandler(LoginUserCommand)
export class LoginUserUseCase
  implements ICommandHandler<LoginUserCommand, { accessToken: string; refreshToken: string }>
{
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService,
    private readonly deviceService: DeviceService,
    private readonly jwtTokenService: JwtTokenService
  ) {}

  async execute(command: LoginUserCommand): Promise<{ accessToken: string; refreshToken: string }> {
    const { dto, ip, name } = command;

    const user: User = await this.userService.checkCredentials(dto.usernameOrEmail, dto.password);
    const device: Device = await this.deviceService.createSession(dto, user, ip, name);

    // Генерируем accessToken и refreshToken
    const { accessToken, refreshToken } = this.authService.createTokens(user, device.id);

    // Декодируем refreshToken
    const decodedRefreshToken = this.jwtTokenService.decodeToken(refreshToken);

    const lastActiveDate: Date = new Date(decodedRefreshToken.iat * 1000);
    const expiresAt: Date = new Date(decodedRefreshToken.exp * 1000);

    // Обновляем сессию
    await this.deviceService.updateDates(device, lastActiveDate, expiresAt);

    // Возвращаем пару токенов
    return { accessToken, refreshToken };
  }
}
