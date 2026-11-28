import { Device } from '../../domain/device';
import { ApiProperty } from '@nestjs/swagger';

export class DeviceViewDto {
  @ApiProperty({
    description: 'Unique identifier of the device',
    example: 42
  })
  id: number;

  @ApiProperty({
    description: 'IP address of the device used for authentication',
    example: '192.168.1.1'
  })
  ip: string;

  @ApiProperty({
    description: 'Device name or identifier',
    example: 'MacBook Pro (Chrome)'
  })
  name: string;

  @ApiProperty({
    description: 'The date and time of the last activity on this device',
    example: '2025-03-10T14:30:00.000Z'
  })
  lastActiveDate: Date;

  static mapToView(device: Device): DeviceViewDto {
    const deviceViewDto: DeviceViewDto = new DeviceViewDto();

    deviceViewDto.id = device.id;
    deviceViewDto.ip = device.ip;
    deviceViewDto.name = device.name;
    deviceViewDto.lastActiveDate = device.last_active_date;

    return deviceViewDto;
  }
}
