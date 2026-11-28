import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ErrorMessageViewDto } from '../../user-account/api/view-dto/error-message.view-dto';
import { JwtAuthGuard } from '../../user-account/guards/bearer/jwt-auth.guard';
import { RolesGuard } from '../../user-account/guards/roles.guard';
import { Roles } from '../../../core/decorators/roles';
import { RoleType } from '../../user-account/domain/role';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { GetAllBoardMembersQuery } from '../application/queries/board-member/get-all-board-members.useCase';
import { BoardMemberViewDto } from './view-dto/board-member.view-dto';
import { CreateBoardMemberDto } from './input-dto/board-member/create-board-member.dto';
import { GetBoardMemberQuery } from '../application/queries/board-member/get-board-member.useCase';
import { CustomRequest } from '../../user-account/interfaces/custom-request.interface';
import { DeleteBoardMemberCommand } from '../application/commands/board-member/delete-board-member.useCase';
import { DeleteAllBoardMembersCommand } from '../application/commands/board-member/delete-all-board-members.useCase';
import { CreateBoardMemberCommand } from '../application/commands/board-member/create-board-member.useCase';
import { GetBoardMemberByIdQuery } from '../application/queries/board-member/get-board-member-by-id.useCase';

@Controller('board-members')
export class BoardMemberController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get all members for a specific board',
    description:
      'Retrieves all members associated with a specific board, including their roles and join dates. Requires appropriate role permissions.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved the list of board members.',
    type: [BoardMemberViewDto]
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'Access to the board is restricted. Only users with the appropriate roles (Admin, Super Admin, or Member) can access this endpoint.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated. A valid JWT token must be provided.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'The specified board does not exist.',
    type: ErrorMessageViewDto
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Get('board/:boardId')
  @HttpCode(HttpStatus.OK)
  async getBoardMembersForASpecificBoard(@Param('boardId') boardId: number): Promise<BoardMemberViewDto[]> {
    return await this.queryBus.execute(new GetAllBoardMembersQuery(boardId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get a board member',
    description:
      'Retrieves details of a specific board member, including their role, join date, and other relevant information. Requires appropriate role permissions.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved the board member details.',
    type: BoardMemberViewDto
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'Access to the board is restricted. Only users with the appropriate roles (Admin, Super Admin, or Member) can access this endpoint.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated. A valid JWT token must be provided.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'The specified board or user does not exist, or the user is not a member of the board.',
    type: ErrorMessageViewDto
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Get('board/:boardId/user/:userId')
  @HttpCode(HttpStatus.OK)
  async getBoardMember(
    @Param('boardId') boardId: number,
    @Param('userId') userId: number
  ): Promise<BoardMemberViewDto> {
    return await this.queryBus.execute(new GetBoardMemberQuery(boardId, userId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Add a member to a board',
    description: 'Adds a new member to a specified board.'
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Successfully added the member to the board.',
    type: BoardMemberViewDto
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'Access to add members is restricted. Only users with the roles ADMIN or SUPER_ADMIN can perform this action.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated. A valid JWT token must be provided.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'The specified board or user does not exist.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'The user is already a member of this board.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @Post()
  async createMember(@Body() dto: CreateBoardMemberDto): Promise<BoardMemberViewDto> {
    const newBoardMemberId: number = await this.commandBus.execute(new CreateBoardMemberCommand(dto));
    return await this.queryBus.execute(new GetBoardMemberByIdQuery(newBoardMemberId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Remove a member from a specific board',
    description:
      'Removes a specific member from a board. \n\n' +
      '- Regular users can only remove themselves from the board.\n' +
      '- Users with roles ADMIN and SUPER_ADMIN can remove any member except themselves.\n' +
      '- The board creator cannot remove themselves.'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'The member was successfully removed from the board.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated. A valid JWT token must be provided.'
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'The user is not a member of the board.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'The specified board or user does not exist.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'The user does not have permission to remove this member.\n\n' +
      '- Regular users can only remove themselves.\n' +
      '- The board creator cannot remove themselves.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('board/:boardId/user/:userId')
  async deleteMember(
    @Param('boardId') boardId: number,
    @Param('userId') userId: number,
    @Req() req: CustomRequest
  ): Promise<void> {
    return await this.commandBus.execute(new DeleteBoardMemberCommand(boardId, userId, req.user));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Remove all members from a board (except the owner)',
    description:
      'Removes all members from a specific board, excluding the board owner. \n\n' +
      '- Only users with roles ADMIN and SUPER_ADMIN can perform this action.\n' +
      '- The board owner cannot be removed.'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'All members (except the owner) were successfully removed from the board.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user must provide a valid JWT token.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'The specified board does not exist.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'Only users with roles ADMIN and SUPER_ADMIN can remove all members.\n\n' + '- The board owner cannot be removed.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('board/:boardId/users')
  async deleteAllMembers(@Param('boardId') boardId: number, @Req() req: CustomRequest): Promise<void> {
    return await this.commandBus.execute(new DeleteAllBoardMembersCommand(boardId, req.user));
  }
}
