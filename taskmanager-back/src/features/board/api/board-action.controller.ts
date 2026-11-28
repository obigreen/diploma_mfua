import { Body, Controller, Get, HttpStatus, Param, Post, Query, UseGuards } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateBoardActionDto } from './input-dto/board-action/create-board-action.dto';
import { BoardActionViewDto } from './view-dto/board-action.view-dto';
import { CreateBoardActionCommand } from '../application/commands/board-action/create-board-action.useCase';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { GetBoardActionsQuery } from '../application/queries/board-action/get-board-actions.useCase';
import { JwtAuthGuard } from '../../user-account/guards/bearer/jwt-auth.guard';
import { RolesGuard } from '../../user-account/guards/roles.guard';
import { Roles } from '../../../core/decorators/roles';
import { RoleType } from '../../user-account/domain/role';
import { ErrorMessageViewDto } from '../../user-account/api/view-dto/error-message.view-dto';

@Controller('board-actions')
export class BoardActionController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @ApiBearerAuth()
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Post()
  async createAction(@Body() dto: CreateBoardActionDto): Promise<BoardActionViewDto> {
    return this.commandBus.execute(new CreateBoardActionCommand(dto));
  }

  /**
   * Получает все действия на доске (можно фильтровать по карточке, колонке, типу действия).
   */
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Retrieve all board actions with optional filters'
  })
  @ApiQuery({
    name: 'boardId',
    required: true,
    description: 'The ID of the board to fetch actions for'
  })
  @ApiQuery({
    name: 'boardCardId',
    required: false,
    description: 'The ID of the board card (optional filter)'
  })
  @ApiQuery({
    name: 'boardColumnId',
    required: false,
    description: 'The ID of the board column (optional filter)'
  })
  @ApiQuery({
    name: 'actionType',
    required: false,
    description: 'Filter by action type (e.g., "create_card", "move_card")'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved board actions',
    type: [BoardActionViewDto]
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Authentication token is missing or invalid'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have access to view these actions'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'The specified board, card, or column does not exist',
    type: ErrorMessageViewDto
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Get('board/:boardId')
  async getBoardActions(
    @Param('boardId') boardId: number,
    @Query('actionType') actionType?: string
  ): Promise<BoardActionViewDto[]> {
    return this.queryBus.execute(new GetBoardActionsQuery(boardId, actionType));
  }
}