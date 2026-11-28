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
  Query,
  Req,
  UseGuards
} from '@nestjs/common';
import { CreateBoardDto } from './input-dto/board/create-board.dto';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateBoardCommand } from '../application/commands/board/create-board.useCase';
import { GetBoardQuery } from '../application/queries/board/get-board.useCase';
import { BoardViewDto } from './view-dto/board.view-dto';
import { JwtAuthGuard } from '../../user-account/guards/bearer/jwt-auth.guard';
import { RolesGuard } from '../../user-account/guards/roles.guard';
import { Roles } from '../../../core/decorators/roles';
import { RoleType } from '../../user-account/domain/role';
import { CustomRequest } from '../../user-account/interfaces/custom-request.interface';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { ErrorMessageViewDto } from '../../user-account/api/view-dto/error-message.view-dto';
import { DeleteBoardCommand } from '../application/commands/board/delete-board-use.case';
import { GetAllBoardsQuery } from '../application/queries/board/get-all-boards.useCase';
import { UpdateBoardCommand } from '../application/commands/board/update-board.useCase';
import { UpdateBoardDto } from './input-dto/board/update-board.dto';
import { GetWithQueryParams } from '../dto/get-with-query-params.input-dto';
import { ArchiveBoardCommand } from '../application/commands/board/archive-board-use.case';
import { RestoreBoardCommand } from '../application/commands/board/restore-board-use.case';

@Controller('boards')
export class BoardController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @ApiBearerAuth()
  @ApiQuery({
    name: 'fromArchive',
    description: 'Optional parameter to filter boards that are archived. Pass true to get only archived board.',
    required: false,
    type: Boolean,
    example: true
  })
  @ApiOperation({
    summary: 'Get a board',
    description: 'Retrieve a specific board by its ID. This endpoint is accessible to authorized users.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The board details were successfully retrieved.',
    type: BoardViewDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated. A valid JWT token must be provided.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'The board with the specified ID was not found, or the request parameters were invalid.',
    type: ErrorMessageViewDto
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Get(':id')
  async getBoardById(@Param('id') id: number, @Query() query: GetWithQueryParams): Promise<BoardViewDto> {
    return await this.queryBus.execute(new GetBoardQuery(id, query.fromArchive));
  }

  @ApiBearerAuth()
  @ApiQuery({
    name: 'fromArchive',
    description: 'Optional parameter to filter boards that are archived. Pass true to get only archived boards.',
    required: false,
    type: Boolean,
    example: true
  })
  @ApiOperation({
    summary: 'Get boards',
    description: 'Retrieve all boards. This endpoint is accessible to authorized users.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The boards details were successfully retrieved.',
    type: BoardViewDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated. A valid JWT token must be provided.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Get()
  async getAllBoards(@Query() query: GetWithQueryParams, @Req() req: CustomRequest): Promise<BoardViewDto[]> {
    return await this.queryBus.execute(new GetAllBoardsQuery(query, req.user.userId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create a new board',
    description:
      'Creates a new board with the provided details. Only users with SUPER_ADMIN or ADMIN roles can create a board.'
  })
  @ApiBody({
    type: CreateBoardDto,
    description: 'The data required to create a board.'
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The board has been successfully created.',
    type: BoardViewDto
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'The request was invalid or missing required parameters.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated. A valid JWT token must be provided.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'The user does not have the necessary permissions to create a board.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  @Post()
  async createBoard(@Body() dto: CreateBoardDto, @Req() req: CustomRequest): Promise<BoardViewDto> {
    const boardId: number = await this.commandBus.execute(new CreateBoardCommand(dto, req.user.userId));
    return await this.queryBus.execute(new GetBoardQuery(boardId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update an existing board',
    description:
      'Updates an existing board with the provided details. Only the owner of the board or users with SUPER_ADMIN role can update it.'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'The board has been successfully updated.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated. A valid JWT token must be provided.'
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'The request was invalid or missing required parameters.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'The board does not exist.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'The user does not have permission to update this board. Only the owner of the board can update it or user with SUPER_ADMIN role.'
  })
  @ApiBody({ type: UpdateBoardDto })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch(':id')
  async updateBoard(
    @Param('id') id: number,
    @Body() dto: UpdateBoardDto,
    @Req() req: CustomRequest
  ): Promise<void> {
    await this.commandBus.execute(new UpdateBoardCommand(id, req.user.userId, dto));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Archive a board',
    description:
      'This endpoint allows a user to archive a board. Only the creator of the board or users with SUPER_ADMIN roles can archive it. Archiving a board will mark it as archived (soft delete) without removing the board data permanently.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Board successfully archived.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Board not found. The provided board ID does not exist.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'The user does not have permission to archive the board. Only the board creator or users with SUPER_ADMIN roles can archive the board.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  @HttpCode(HttpStatus.OK)
  @Patch(':id/archive')
  async archiveBoard(@Param('id') id: number, @Req() req: CustomRequest): Promise<BoardViewDto> {
    const archivedBoardId: number = await this.commandBus.execute(new ArchiveBoardCommand(id, req.user.userId));
    return this.queryBus.execute(new GetBoardQuery(archivedBoardId, true));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Restore a board from archive',
    description:
      'This endpoint allows a user to restore a board that was previously archived. Only the creator of the board or users with SUPER_ADMIN roles can restore the board. Restoring the board makes it active again.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Board successfully restored from archive.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Board not found. The provided board ID does not exist.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'The user does not have permission to restore the board. Only the board creator or users with SUPER_ADMIN roles can restore the board.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  @HttpCode(HttpStatus.OK)
  @Patch(':id/restore')
  async restoreBoard(@Param('id') id: number, @Req() req: CustomRequest): Promise<BoardViewDto> {
    const restoredBoardId: number = await this.commandBus.execute(new RestoreBoardCommand(id, req.user.userId));
    return this.queryBus.execute(new GetBoardQuery(restoredBoardId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Delete a board',
    description:
      'This endpoint allows a user to permanently delete a board. Only the creator of the board or users with SUPER_ADMIN roles can delete the board. Deleting a board will remove it permanently from the system (hard delete).'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Board successfully deleted.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Board not found. The provided board ID does not exist.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'The user does not have permission to delete the board. Only the board creator or users with SUPER_ADMIN roles can delete the board.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async deleteBoard(@Param('id') id: number, @Req() req: CustomRequest): Promise<void> {
    return await this.commandBus.execute(new DeleteBoardCommand(id, req.user.userId));
  }
}
