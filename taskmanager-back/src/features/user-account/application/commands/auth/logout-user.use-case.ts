import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { JwtService } from '@nestjs/jwt';
import { JwtTokenService } from '../../../../../utils/jwt-token.service';
import { DeviceService } from '../../device.service';
import { Device } from '../../../domain/device';
import { UnauthorizedDomainException } from '../../../../../exeptions/domain-exceptions';

export class LogoutUserCommand {
  constructor(public readonly token: string) {}
}

@CommandHandler(LogoutUserCommand)
export class LogoutUserUseCase implements ICommandHandler<LogoutUserCommand> {
  constructor(
    private readonly jwtService: JwtService,
    private readonly jwtTokenService: JwtTokenService,
    private readonly deviceService: DeviceService
  ) {}

  async execute(command: LogoutUserCommand): Promise<void> {
    const { token } = command;

    // Проверяем валидность токена
    const { deviceId, exp } = this.jwtTokenService.decodeToken(token);

    // Удаляем сессию по deviceId
    const device: Device = await this.deviceService.findSessionByDeviceId(deviceId);

    // Проверяем, что exp из базы данных соответствует exp из токена
    const sessionExpiresAt: number = device.expires_at.getTime();
    if (exp * 1000 !== sessionExpiresAt) {
      throw new UnauthorizedDomainException('Refresh token has expired or is invalid');
    }

    // Удаляем сессию по deviceId
    await this.deviceService.deleteSessionDeviceByDeviceId(deviceId);
  }
}
