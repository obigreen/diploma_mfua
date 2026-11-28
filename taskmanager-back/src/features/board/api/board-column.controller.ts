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
import { ApiBearerAuth, ApiBody, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../user-account/guards/bearer/jwt-auth.guard';
import { RolesGuard } from '../../user-account/guards/roles.guard';
import { Roles } from '../../../core/decorators/roles';
import { RoleType } from '../../user-account/domain/role';
import { CustomRequest } from '../../user-account/interfaces/custom-request.interface';
import { BoardColumnViewDto } from './view-dto/board-column.view-dto';
import { PartialUpdateBoardColumnDto } from './input-dto/board-column/partial-update-board-column.dto';
import { UpdateBoardColumnCommand } from '../application/commands/board-column/update-board-column.useCase';
import { RestoreBoardColumnCommand } from '../application/commands/board-column/restore-board-column-use.case';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ErrorMessageViewDto } from '../../user-account/api/view-dto/error-message.view-dto';
import { UpdateBoardColumnDto } from './input-dto/board-column/update-board-column.dto';
import { BoardViewDto } from './view-dto/board.view-dto';
import { CreateBoardColumnDto } from './input-dto/board-column/create-board-column.dto';
import { CreateBoardColumnCommand } from '../application/commands/board-column/create-board-column.useCase';
import { GetBoardColumnQuery } from '../application/queries/board-column/get-board-column.useCase';
import { DeleteBoardColumnCommand } from '../application/commands/board-column/delete-board-column-use.case';
import { GetBoardColumnsForSpecificBoardQuery } from '../application/queries/board-column/get-board-columns-for-specific-board.useCase';
import { GetWithQueryParams } from '../dto/get-with-query-params.input-dto';
import { ArchiveBoardColumnCommand } from '../application/commands/board-column/archive-board-column-use.case';

@Controller('board-columns')
export class BoardColumnController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @ApiBearerAuth()
  @ApiQuery({
    name: 'fromArchive',
    description: 'Optional parameter to filter columns that are archived. Pass true to get only archived columns.',
    required: false,
    type: Boolean,
    example: true
  })
  @ApiOperation({
    summary: 'Get columns for a specific board',
    description: 'Retrieve all columns. This endpoint is accessible to authorized users.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The columns details were successfully retrieved.',
    type: BoardViewDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated. A valid JWT token must be provided.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Get('board/:boardId')
  async getColumnsForASpecificBoard(
    @Param('boardId') boardId: number,
    @Query() query: GetWithQueryParams
  ): Promise<BoardColumnViewDto> {
    return await this.queryBus.execute(new GetBoardColumnsForSpecificBoardQuery(boardId, query));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create a column',
    description:
      'Creates a new column with the provided details. Only users with SUPER_ADMIN or ADMIN roles can create a column.'
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The column has been successfully created.',
    type: BoardColumnViewDto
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
    description:
      'The user does not have permission to create a column. Only the owner of the board can create it or user with SUPER_ADMIN role.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @Post()
  async createColumn(@Body() dto: CreateBoardColumnDto): Promise<BoardColumnViewDto> {
    const boardColumnId: number = await this.commandBus.execute(new CreateBoardColumnCommand(dto));
    return await this.queryBus.execute(new GetBoardColumnQuery(boardColumnId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update a column',
    description:
      'Updates an existing column with the provided details. Only the owner of the board or users with SUPER_ADMIN role can update it.'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'The column has been successfully updated.',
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
    status: HttpStatus.NOT_FOUND,
    description: 'The column does not exist.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'The user does not have permission to update this column. Only the owner of the board can update it or user with SUPER_ADMIN role.'
  })
  @ApiBody({ type: UpdateBoardColumnDto })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch('/:id')
  async updateColumn(@Param('id') id: number, @Body() dto: PartialUpdateBoardColumnDto): Promise<void> {
    await this.commandBus.execute(new UpdateBoardColumnCommand(id, dto));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Archive a column',
    description:
      'This endpoint allows a user to archive a column. Only the creator of the board or users with SUPER_ADMIN roles can archive it. Archiving a column will mark it as archived (soft delete) without removing the column data permanently.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Column successfully archived.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Column not found. The provided column ID does not exist.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'The user does not have permission to archive the column. Only the board creator or users with SUPER_ADMIN roles can archive the column.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  @HttpCode(HttpStatus.OK)
  @Patch('/:id/archive')
  async archiveColumn(@Param('id') id: number, @Req() req: CustomRequest): Promise<BoardColumnViewDto> {
    const archivedColumnId: number = await this.commandBus.execute(new ArchiveBoardColumnCommand(id, req.user.userId));
    return this.queryBus.execute(new GetBoardColumnQuery(archivedColumnId, true));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Restore a column from archive',
    description:
      'This endpoint allows a user to restore a column that was previously archived. Only the creator of the board or users with SUPER_ADMIN roles can restore the column. Restoring the column makes it active again.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Column successfully restored from archive.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Column not found. The provided board ID does not exist.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'The user does not have permission to restore the column. Only the board creator or users with SUPER_ADMIN roles can restore the column.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  @HttpCode(HttpStatus.OK)
  @Patch('/:id/restore')
  async restoreColumn(@Param('id') id: number, @Req() req: CustomRequest): Promise<BoardColumnViewDto> {
    const restoredColumnId = await this.commandBus.execute(new RestoreBoardColumnCommand(id, req.user.userId));
    return await this.queryBus.execute(new GetBoardColumnQuery(restoredColumnId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Delete a column',
    description:
      'This endpoint allows a user to permanently delete a column. Only the creator of the column or users with SUPER_ADMIN roles can delete the column. Deleting a column will remove it permanently from the system (hard delete).'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Column successfully deleted.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Column not found. The provided column ID does not exist.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'The user does not have permission to delete the column. Only the column creator or users with SUPER_ADMIN roles can delete the column.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('/:id')
  async deleteColumn(@Param('id') id: number, @Req() req: CustomRequest): Promise<void> {
    return await this.commandBus.execute(new DeleteBoardColumnCommand(id, req.user.userId));
  }
}
