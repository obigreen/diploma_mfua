import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { JwtTokenService } from '../../../../../utils/jwt-token.service';
import { DeviceRepository } from '../../../infrastructure/device.repository';

export class DeleteAllDevicesExceptCurrentCommand {
  constructor(public readonly refreshToken: string) {}
}

@CommandHandler(DeleteAllDevicesExceptCurrentCommand)
export class DeleteAllDevicesExceptCurrentUseCase implements ICommandHandler<DeleteAllDevicesExceptCurrentCommand> {
  constructor(
    private readonly jwtTokenService: JwtTokenService,
    private readonly deviceRepository: DeviceRepository,
  ) {}

  async execute(command: DeleteAllDevicesExceptCurrentCommand): Promise<void> {
    const { refreshToken } = command;

    // Получаем данные из токена
    const { id: userId, deviceId } = this.jwtTokenService.decodeToken(refreshToken);

    // Удаляем все устройства пользователя, кроме текущего
    await this.deviceRepository.deleteAllDevicesExceptCurrent(userId, deviceId);
  }
}
