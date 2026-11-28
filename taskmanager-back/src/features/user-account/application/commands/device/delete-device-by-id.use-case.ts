import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { JwtTokenService } from '../../../../../utils/jwt-token.service';
import { DeviceService } from '../../device.service';
import { DeviceRepository } from '../../../infrastructure/device.repository';
import { Device } from '../../../domain/device';
import { ForbiddenDomainException, NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';

export class DeleteDeviceByIdCommand {
  constructor(
    public readonly deviceId: number,
    public readonly refreshToken: string,
  ) {}
}

@CommandHandler(DeleteDeviceByIdCommand)
export class DeleteDeviceByIdUseCase implements ICommandHandler<DeleteDeviceByIdCommand> {
  constructor(
    private readonly jwtTokenService: JwtTokenService,
    private readonly deviceService: DeviceService,
    private readonly deviceRepository: DeviceRepository,
  ) {}

  async execute(command: DeleteDeviceByIdCommand): Promise<void> {
    const { deviceId, refreshToken } = command;

    // Проверяем, существует ли устройство
    const device: Device | null = await this.deviceRepository.findByDeviceId(deviceId);
    if (!device) {
      throw new NotFoundDomainException('Session not found or mismatched');
    }

    // Получаем данные пользователя из refreshToken
    const { id: userId } = this.jwtTokenService.decodeToken(refreshToken);

    // Проверяем, принадлежит ли устройство текущему пользователю
    if (device.user.id !== userId) {
      throw new ForbiddenDomainException('Cannot delete device of another user');
    }

    // Удаляем устройство
    await this.deviceService.deleteSessionDeviceByDeviceId(deviceId);
  }
}
