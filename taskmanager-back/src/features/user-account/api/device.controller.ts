import { Controller, Delete, Get, HttpCode, HttpStatus, Param, Req, UseGuards } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { DeviceViewDto } from './view-dto/device.view-dto';
import { RefreshTokenGuard } from '../guards/bearer/refresh-token.guard';
import { UserContextDto } from '../guards/user-context-dto';
import { ExtractUserFromRequest } from '../../../core/decorators/extract-user-from-request';
import { Request } from 'express';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { GetUserDeviceQuery } from '../application/queries/device/get-user-device.use-case';
import { ErrorMessageViewDto } from './view-dto/error-message.view-dto';
import { DeleteAllDevicesExceptCurrentCommand } from '../application/commands/device/delete-all-devices-except-current.use-case';
import { DeleteDeviceByIdCommand } from '../application/commands/device/delete-device-by-id.use-case';

@Controller('devices')
export class DeviceController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @UseGuards(RefreshTokenGuard)
  @ApiOperation({
    summary: 'Get all user devices',
    description:
      'Retrieves a list of all devices associated with the authenticated user. Requires a valid refresh token.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved the list of devices.',
    type: [DeviceViewDto]
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the refresh token is invalid.',
    type: ErrorMessageViewDto
  })
  @Get()
  getAllDevices(@ExtractUserFromRequest() user: UserContextDto): Promise<DeviceViewDto[]> {
    return this.queryBus.execute(new GetUserDeviceQuery(user.userId));
  }

  @UseGuards(RefreshTokenGuard)
  @ApiOperation({
    summary: 'Delete all devices except current',
    description:
      'Removes all active user sessions (devices) except the one associated with the current refresh token. This is useful for logging out of all other devices while keeping the current session active.'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'All user devices except the current one were successfully deleted.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the refresh token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Access denied. The user does not have permission to perform this action.',
    type: ErrorMessageViewDto
  })
  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteAllDeviceExceptCurrent(@Req() req: Request): Promise<void> {
    await this.commandBus.execute(new DeleteAllDevicesExceptCurrentCommand(req.cookies?.refreshToken));
  }

  @UseGuards(RefreshTokenGuard)
  @ApiOperation({
    summary: 'Delete a specific device',
    description:
      'Removes a specific device session for the authenticated user. This is useful for logging out of a specific device remotely.'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'The device was successfully deleted.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'The specified device was not found or does not belong to the user.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the refresh token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Access denied. The user does not have permission to delete this device.'
  })
  @Delete('/:deviceId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteDeviceById(@Param('deviceId') deviceId: number, @Req() req: Request): Promise<void> {
    const refreshToken = req.cookies?.refreshToken;
    await this.commandBus.execute(new DeleteDeviceByIdCommand(deviceId, refreshToken));
  }
}
