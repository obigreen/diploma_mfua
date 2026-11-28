import { DeviceViewDto } from '../../api/view-dto/device.view-dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Device } from '../../domain/device';

export class DeviceQueryRepository {
  constructor(
    @InjectRepository(Device)
    private readonly repository: Repository<Device>
  ) {}

  async findAllByUserId(id: number): Promise<DeviceViewDto[]> {
    const devices: Device[] | null = await this.repository
      .createQueryBuilder('device')
      .where('device.user_id = :id', { id })
      .getMany();

    return devices.map(DeviceViewDto.mapToView);
  }
}
