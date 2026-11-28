import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, UseGuards } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { BoardViewDto } from './view-dto/board.view-dto';
import { JwtAuthGuard } from '../../user-account/guards/bearer/jwt-auth.guard';
import { RolesGuard } from '../../user-account/guards/roles.guard';
import { Roles } from '../../../core/decorators/roles';
import { RoleType } from '../../user-account/domain/role';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CreateBoardCardSubscriberDto } from './input-dto/board-card-subscriber/create-board-card-subscriber.dto';
import { CreateBoardCardSubscriberCommand } from '../application/commands/board-card-subscriber/create-board-card-subscriber.useCase';
import { GetBoardCardSubscriberQuery } from '../application/queries/board-card-subscriber/get-board-card-subscriber.useCase';
import { GetAllBoardCardSubscribersQuery } from '../application/queries/board-card-subscriber/get-all-board-card-subscribers.useCase';
import { BoardCardSubscriberViewDto } from './view-dto/board-card-subscriber.view-dto';
import { DeleteBoardCardSubscriberCommand } from '../application/commands/board-card-subscriber/delete-board-card-subscriber.useCase';

@Controller('board-card-subscribers')
export class BoardCardSubscriberController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Получить список активных подписчиков текущей карточки',
    description: 'Возвращает список активных подписчиков текущей карточки'
  })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Get('board-card/:boardCardId')
  @HttpCode(HttpStatus.OK)
  async getAllBoardCardMembers(@Param('boardCardId') boardCardId: number): Promise<BoardCardSubscriberViewDto[]> {
    return await this.queryBus.execute(new GetAllBoardCardSubscribersQuery(boardCardId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Подписать пользователя на обновления карточки',
    description: 'Пользователь становится подписчиком карточки и получает уведомления об изменениях в ней'
  })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createBoardCardSubscriber(@Body() dto: CreateBoardCardSubscriberDto): Promise<BoardViewDto> {
    const newBoardCardSubscriberId: number = await this.commandBus.execute(new CreateBoardCardSubscriberCommand(dto));
    return await this.queryBus.execute(new GetBoardCardSubscriberQuery(newBoardCardSubscriberId, dto.userId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Открепить пользователя от текущей карточки',
    description: 'Пользователь передает быть исполнителем задачи, описанной в текущей карточке'
  })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Delete('board-card/:boardCardId/user/:userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteCardMember(@Param('boardCardId') boardCardId: number, @Param('userId') userId: number): Promise<void> {
    await this.commandBus.execute(new DeleteBoardCardSubscriberCommand(boardCardId, userId));
  }
}
