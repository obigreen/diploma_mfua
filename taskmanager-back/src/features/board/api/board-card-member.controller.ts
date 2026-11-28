import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Req, UseGuards } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { BoardViewDto } from './view-dto/board.view-dto';
import { JwtAuthGuard } from '../../user-account/guards/bearer/jwt-auth.guard';
import { RolesGuard } from '../../user-account/guards/roles.guard';
import { Roles } from '../../../core/decorators/roles';
import { RoleType } from '../../user-account/domain/role';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CreateBoardCardMemberCommand } from '../application/commands/board-card-member/create-board-card-member.useCase';
import { GetBoardCardMemberQuery } from '../application/queries/board-card-member/get-board-card-member.useCase';
import { GetAllBoardCardMembersQuery } from '../application/queries/board-card-member/get-all-board-card-members.useCase';
import { DeleteBoardCardMemberCommand } from '../application/commands/board-card-member/delete-board-card-member.useCase';
import { ErrorMessageViewDto } from '../../user-account/api/view-dto/error-message.view-dto';
import { BoardCardMemberViewDto } from './view-dto/board-card-member.view-dto';
import { CustomRequest } from '../../user-account/interfaces/custom-request.interface';
import { CreateBoardCardMemberDto } from './input-dto/board-card-member/create-board-card-member.dto';

@Controller('board-card-members')
export class BoardCardMemberController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get active members of a board card',
    description: 'Returns a list of users assigned to the specified board card as active task executors.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved the list of board card members.',
    type: [BoardCardMemberViewDto]
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the provided token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'The user does not have permission to view the members of this board card.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Board card not found. The provided board card ID does not exist.',
    type: ErrorMessageViewDto
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Get(':boardId')
  @HttpCode(HttpStatus.OK)
  async getAllBoardCardMembersByBoardId(
    @Param('boardId') boardId: number,
    @Req() req: CustomRequest
  ): Promise<BoardCardMemberViewDto[]> {
    return await this.queryBus.execute(new GetAllBoardCardMembersQuery(boardId, req.user.userId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Attach a user to a board card',
    description: 'Assigns a user as an executor of the task described in the specified board card.'
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'User successfully assigned to the board card.',
    type: BoardCardMemberViewDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'The user does not have permission to assign a member to this board card.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Board card or user not found. The provided boardCardId or userId does not exist.'
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'The user is already assigned to this board card.',
    type: ErrorMessageViewDto
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createCardMember(@Body() dto: CreateBoardCardMemberDto, @Req() req: CustomRequest): Promise<BoardViewDto> {
    const newBoardCardMemberId = await this.commandBus.execute(new CreateBoardCardMemberCommand(dto, req.user.userId));
    return await this.queryBus.execute(new GetBoardCardMemberQuery(newBoardCardMemberId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Detach a user from the board card',
    description: 'Removes a user from the list of executors of the task described in the specified board card.'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'User successfully removed from the board card.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'The user does not have permission to remove members from this board card.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description:
      'Board card or user not found. The provided boardCardId or userId does not exist or the user is not assigned to this card.',
    type: ErrorMessageViewDto
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Delete('board-card/:boardCardId/user/:userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteCardMember(
    @Param('boardCardId') boardCardId: number,
    @Param('userId') userId: number,
    @Req() req: CustomRequest
  ): Promise<void> {
    await this.commandBus.execute(new DeleteBoardCardMemberCommand(boardCardId, userId, req.user.userId));
  }
}
