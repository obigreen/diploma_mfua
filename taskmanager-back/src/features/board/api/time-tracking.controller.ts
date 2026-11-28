import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../user-account/guards/bearer/jwt-auth.guard';
import { RolesGuard } from '../../user-account/guards/roles.guard';
import { Roles } from '../../../core/decorators/roles';
import { RoleType } from '../../user-account/domain/role';
import { CustomRequest } from '../../user-account/interfaces/custom-request.interface';
import { CreateTimeTrackingDto } from './input-dto/time-tracking/create-time-tracking.dto';
import { TimeTrackingViewDto } from './view-dto/time-tracking.view-dto';
import { GetTimeTrackingQuery } from '../application/queries/time-tracking/get-time-tracking.useCase';
import { CreateTimeTrackingCommand } from '../application/commands/time-tracking/create-time-tracking.useCase';
import { GetTotalTimeByBoardQuery } from '../application/queries/time-tracking/get-total-time-by-board-use.case';
import { TotalTimeByCardViewDto } from './view-dto/total-time-by-card.view-dto';
import { GetTimeTrackingByUserAndBoardQuery } from '../application/queries/time-tracking/get-time-trecking-by-user-and-card.useCase';
import { DeleteTimeTrackingCommand } from '../application/commands/time-tracking/delete-time-tracking.useCase';
import { UpdateTimeTrackingDto } from './input-dto/time-tracking/update-time-tracking.dto';
import { UpdateTimeTrackingCommand } from '../application/commands/time-tracking/update-time-tracking.useCase';
import { GetTotalTimeByUserQuery } from '../application/queries/time-tracking/get-total-time-by-user-use.case';
import { GetAllTimeTrackingsQuery } from '../application/queries/time-tracking/get-all-time-trackings.useCase';

@Controller('time-tracking')
export class TimeTrackingController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Get()
  async getAllTimeTrackings() {
    return this.queryBus.execute(new GetAllTimeTrackingsQuery());
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Get('board/:boardId/total-time')
  async getTotalTimeByBoard(@Param('boardId') boardId: number): Promise<TotalTimeByCardViewDto> {
    return await this.queryBus.execute(new GetTotalTimeByBoardQuery(boardId));
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Get('board/:boardId')
  async getTimeByUserAndBoard(@Param('boardId') boardId: number) {
    return this.queryBus.execute(new GetTimeTrackingByUserAndBoardQuery(boardId));
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Get('board/:boardId/user-total-time')
  async getTotalTimeByUserAndBoard(@Param('boardId') boardId: number, @Req() req: CustomRequest) {
    return this.queryBus.execute(new GetTotalTimeByUserQuery(boardId, req.user.userId));
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Post()
  async createTimeTracking(
    @Body() dto: CreateTimeTrackingDto,
    @Req() req: CustomRequest
  ): Promise<TimeTrackingViewDto> {
    const timeTrackingId: number = await this.commandBus.execute(new CreateTimeTrackingCommand(dto, req.user.userId));
    return await this.queryBus.execute(new GetTimeTrackingQuery(timeTrackingId));
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Patch(':id')
  async updateTimeTracking(
    @Param('id') id: number,
    @Body() dto: UpdateTimeTrackingDto,
    @Req() req: CustomRequest
  ): Promise<void> {
    return await this.commandBus.execute(new UpdateTimeTrackingCommand(id, dto, req.user.userId));
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Delete(':id')
  async deleteTimeTracking(@Param('id') id: number, @Req() req: CustomRequest) {
    return this.commandBus.execute(new DeleteTimeTrackingCommand(id, req.user.userId));
  }
}
