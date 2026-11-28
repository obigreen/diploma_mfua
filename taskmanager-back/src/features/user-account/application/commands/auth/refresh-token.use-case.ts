import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { JwtTokenService } from '../../../../../utils/jwt-token.service';
import { DeviceService } from '../../device.service';
import { AuthService } from '../../auth.service';
import { UserRepository } from '../../../infrastructure/user.repository';
import { Device } from '../../../domain/device';

export class RefreshTokenCommand {
  constructor(public readonly token: string) {}
}

@CommandHandler(RefreshTokenCommand)
export class RefreshTokenUseCase implements ICommandHandler<RefreshTokenCommand> {
  constructor(
    private readonly jwtTokenService: JwtTokenService,
    private readonly deviceService: DeviceService,
    private readonly authService: AuthService,
    private readonly userRepository: UserRepository
  ) {}

  async execute(command: RefreshTokenCommand): Promise<{ accessToken: string; refreshToken: string }> {
    const { token } = command;

    // Извлекаем данные текущей сессии пользователя из старого refreshToken
    const { id, deviceId, exp } = this.jwtTokenService.decodeToken(token);

    const user = await this.userRepository.findById(id);

    // Находим текущее устройство с активной сессией по данным из refreshToken
    const device: Device = await this.deviceService.checkSessionDevice(id, deviceId, exp);

    // Генерируем новую пару токенов
    const { accessToken, refreshToken } = this.authService.createTokens(user, deviceId);

    // Декодируем свежий refreshToken и достаем из него дату создания и протухания
    const decodedToken = this.jwtTokenService.decodeToken(refreshToken);
    const lastActiveDate: Date = new Date(decodedToken.iat * 1000);
    const expiresAt: Date = new Date(decodedToken.exp * 1000);

    // Присваиваем новые даты создания и протухания, обновляем текущее устройство
    await this.deviceService.updateDates(device, lastActiveDate, expiresAt);

    // Возвращаем токены
    return { accessToken, refreshToken };
  }
}
