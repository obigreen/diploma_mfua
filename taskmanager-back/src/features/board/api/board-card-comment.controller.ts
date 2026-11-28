import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  UseGuards
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { BoardViewDto } from './view-dto/board.view-dto';
import { JwtAuthGuard } from '../../user-account/guards/bearer/jwt-auth.guard';
import { RolesGuard } from '../../user-account/guards/roles.guard';
import { Roles } from '../../../core/decorators/roles';
import { RoleType } from '../../user-account/domain/role';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CreateBoardCardCommentDto } from './input-dto/board-card-comment/create-board-card-comment.dto';
import { CustomRequest } from '../../user-account/interfaces/custom-request.interface';
import { CreateBoardCardCommentCommand } from '../application/commands/board-card-comment/create-board-card-comment.useCase';
import { GetBoardCardCommentQuery } from '../application/queries/board-card-comment/get-board-card-member.useCase';
import { BoardCardCommentViewDto } from './view-dto/board-card-comment.view-dto';
import { GetAllBoardCardCommentsQuery } from '../application/queries/board-card-comment/get-all-board-card-comments.useCase';
import { UpdateBoardCardCommentDto } from './input-dto/board-card-comment/update-board-card-comment.dto';
import { UpdateBoardCardCommentCommand } from '../application/commands/board-card-comment/update-board-card-comment.useCase';
import { DeleteBoardCardCommentCommand } from '../application/commands/board-card-comment/delete-board-card-comment.useCase';
import { ErrorMessageViewDto } from '../../user-account/api/view-dto/error-message.view-dto';

@Controller('board-card-comments')
export class BoardCardCommentController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get all comments for a board card',
    description: 'Retrieves a list of all comments associated with a specific board card.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved the list of comments.',
    type: [BoardCardCommentViewDto]
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'The user does not have permission to view comments for this board card.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Board card not found. The provided boardCardId does not exist.',
    type: ErrorMessageViewDto
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Get('board/:boardId')
  @HttpCode(HttpStatus.OK)
  async getAllBoardCardComments(
    @Param('boardId') boardId: number,
    @Req() req: CustomRequest
  ): Promise<BoardCardCommentViewDto[]> {
    return await this.queryBus.execute(new GetAllBoardCardCommentsQuery(boardId, req.user.userId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create a comment for a board card',
    description: 'Allows a board member or SUPER_ADMIN to add a comment to a specific board card.'
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The comment was successfully created and returned.',
    type: BoardViewDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'The user does not have permission to add a comment to this board card.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Board card not found. The provided boardCardId does not exist.'
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request body. Required fields are missing or have incorrect values.',
    type: ErrorMessageViewDto
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createCardComment(@Body() dto: CreateBoardCardCommentDto, @Req() req: CustomRequest): Promise<BoardViewDto> {
    const newBoardCardCommentId: number = await this.commandBus.execute(
      new CreateBoardCardCommentCommand(dto, req.user.userId)
    );
    return await this.queryBus.execute(new GetBoardCardCommentQuery(newBoardCardCommentId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update a comment on a board card',
    description:
      'Allows a board member to update an existing comment on a board card. Only the author of the comment can modify it.'
  })
  @ApiBody({
    description: 'The updated content of the comment.',
    required: true,
    type: UpdateBoardCardCommentDto
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'The comment was successfully updated.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'The user does not have permission to update this comment.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Comment not found. The provided comment ID does not exist.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request body. Required fields are missing or contain incorrect values.',
    type: ErrorMessageViewDto
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Patch('/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async updateCardComment(
    @Param('id') id: number,
    @Body() dto: UpdateBoardCardCommentDto,
    @Req() req: CustomRequest
  ): Promise<void> {
    await this.commandBus.execute(new UpdateBoardCardCommentCommand(id, dto, req.user.userId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Delete a comment',
    description:
      'Allows the author of the comment or a SUPER_ADMIN to delete a comment from a board card. Other users cannot delete comments they did not create.'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'The comment was successfully deleted.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'The user does not have permission to delete this comment.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Comment not found. The provided comment ID does not exist.',
    type: ErrorMessageViewDto
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Delete('/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteCardMember(@Param('id') id: number, @Req() req: CustomRequest): Promise<void> {
    await this.commandBus.execute(new DeleteBoardCardCommentCommand(id, req.user.userId));
  }
}
