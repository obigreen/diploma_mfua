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
  Put,
  Query,
  Req,
  UseGuards
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { JwtAuthGuard } from '../../user-account/guards/bearer/jwt-auth.guard';
import { RolesGuard } from '../../user-account/guards/roles.guard';
import { Roles } from '../../../core/decorators/roles';
import { RoleType } from '../../user-account/domain/role';
import { CreateBoardCardCommand } from '../application/commands/board-card/create-board-card.useCase';
import { CreateBoardCardDto } from './input-dto/board-card/create-board-card.dto';
import { CustomRequest } from '../../user-account/interfaces/custom-request.interface';
import { GetBoardCardQuery } from '../application/queries/board-card/get-board-card.useCase';
import { GetWithQueryParams } from '../dto/get-with-query-params.input-dto';
import { BoardCardViewDto } from './view-dto/board-card.view-dto';
import { GetAllBoardCardsQuery } from '../application/queries/board-card/get-all-board-cards.useCase';
import { UpdateBoardCardDto } from './input-dto/board-card/update-board-card.dto';
import { UpdateBoardCardCommand } from '../application/commands/board-card/update-board-card.useCase';
import { DeleteWithQueryParams } from '../dto/delete-board-with-query-params.input-dto';
import { DeleteBoardCardCommand } from '../application/commands/board-card/delete-board-card-use.case';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { ErrorMessageViewDto } from '../../user-account/api/view-dto/error-message.view-dto';
import { RestoreBoardCardCommand } from '../application/commands/board-card/restore-board-card-use.case';
import { ArchiveBoardCardCommand } from '../application/commands/board-card/archive-board-card-use.case';

@Controller('board-cards')
export class BoardCardController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get a board card',
    description:
      'Retrieves a specific board card by its ID. Only authorized users (ADMIN, SUPER_ADMIN, or USER) can access this endpoint.'
  })
  @ApiResponse({
    status: 200,
    description: 'Returns the requested board card.',
    type: BoardCardViewDto
  })
  @ApiResponse({
    status: 401,
    description: 'The user is not authenticated or no token was provided.'
  })
  @ApiResponse({
    status: 403,
    description: 'The user does not have permission to access this board card.'
  })
  @ApiResponse({
    status: 404,
    description: 'The board card does not exist.',
    type: ErrorMessageViewDto
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async getBoardCardById(@Param('id') id: number, @Query() query: GetWithQueryParams): Promise<BoardCardViewDto> {
    return await this.queryBus.execute(new GetBoardCardQuery(id, query.fromArchive));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get all board cards',
    description:
      'Retrieves all board cards for a given board. Supports filtering by archive status. Only authorized users (ADMIN, SUPER_ADMIN, or USER) can access this endpoint.'
  })
  @ApiQuery({
    name: 'fromArchive',
    required: false,
    description: 'Filter to retrieve only archived cards if true, or only active cards if false.',
    type: Boolean,
    example: true
  })
  @ApiResponse({
    status: 200,
    description: 'Returns an array of board cards.',
    type: [BoardCardViewDto]
  })
  @ApiResponse({
    status: 401,
    description: 'The user is not authenticated or no token was provided.'
  })
  @ApiResponse({
    status: 403,
    description: 'The user does not have permission to access this board.'
  })
  @ApiResponse({
    status: 404,
    description: 'The board does not exist.',
    type: ErrorMessageViewDto
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Get('board/:boardId')
  @HttpCode(HttpStatus.OK)
  async getAllBoardCards(
    @Param('boardId') boardId: number,
    @Query() query: GetWithQueryParams
  ): Promise<BoardCardViewDto[]> {
    return await this.queryBus.execute(new GetAllBoardCardsQuery(boardId, query));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create a new board card',
    description:
      'Creates a new card in a board column. Only authenticated users (SUPER_ADMIN, ADMIN, or USER) can create a card.'
  })
  @ApiBody({
    type: CreateBoardCardDto,
    description: 'The data required to create a board card.'
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The board card was successfully created and returned.',
    type: BoardCardViewDto
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the token is missing.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'The user does not have permission to create a card in this board.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'The specified column does not exist.',
    type: ErrorMessageViewDto
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createCard(@Body() dto: CreateBoardCardDto, @Req() req: CustomRequest): Promise<BoardCardViewDto> {
    const newBoardCardId: number = await this.commandBus.execute(new CreateBoardCardCommand(dto, req.user.userId));
    return await this.queryBus.execute(new GetBoardCardQuery(newBoardCardId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update a board card',
    description:
      'Updates an existing board card with the provided data. Only authenticated users (SUPER_ADMIN, ADMIN, or USER) can update a card.'
  })
  @ApiBody({
    type: UpdateBoardCardDto,
    description: 'The data to update the board card'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'The board card was successfully updated'
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the token is missing'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'The user does not have permission to update this card'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'The board card does not exist',
    type: ErrorMessageViewDto
  })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Patch(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async updateCard(@Param('id') id: number, @Body() dto: UpdateBoardCardDto, @Req() req: CustomRequest): Promise<void> {
    await this.commandBus.execute(new UpdateBoardCardCommand(id, dto, req.user.userId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Archive a board card',
    description:
      'This endpoint allows a user to archive a board card. Only the members of the board or users with SUPER_ADMIN roles can archive it. Archiving a board card will mark it as archived (soft delete) without removing the board card data permanently.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Board card successfully archived.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Board card not found. The provided board card ID does not exist.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'The user does not have permission to archive the board card. Only the members of the board or users with SUPER_ADMIN roles can archive the board card.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Patch(':id/archive')
  @HttpCode(HttpStatus.OK)
  async archiveCard(
    @Param('id') id: number,
    @Query() query: DeleteWithQueryParams,
    @Req() req: CustomRequest
  ): Promise<BoardCardViewDto> {
    await this.commandBus.execute(new ArchiveBoardCardCommand(id, req.user.userId));
    return this.queryBus.execute(new GetBoardCardQuery(id, true));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Restore an archived board card',
    description:
      'This endpoint allows a user to restore an archived board card. Only the members of the board or users with SUPER_ADMIN roles can restore it. Restoring a board card will mark it as active again without losing any previous data.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Board card successfully restored.',
    type: BoardCardViewDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Board card not found. The provided board card ID does not exist or is not archived.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'The user does not have permission to restore the board card. Only the members of the board or users with SUPER_ADMIN roles can restore the board card.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Patch(':id/restore')
  @HttpCode(HttpStatus.OK)
  async restoreCard(
    @Param('id') id: number,
    @Query() query: DeleteWithQueryParams,
    @Req() req: CustomRequest
  ): Promise<BoardCardViewDto> {
    await this.commandBus.execute(new RestoreBoardCardCommand(id, req.user.userId));
    return this.queryBus.execute(new GetBoardCardQuery(id));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Delete or archive a board card',
    description:
      'This endpoint allows a user to either permanently delete or archive a board card. If the `isSoftDelete` query parameter is set to `true`, the card will be archived (soft delete). Otherwise, it will be permanently deleted. Only the members of the board or users with SUPER_ADMIN roles can perform this action.'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Board card successfully deleted or archived.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Board card not found. The provided board card ID does not exist.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'The user does not have permission to delete or archive the board card. Only the members of the board or users with SUPER_ADMIN roles can perform this action.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.USER)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteCard(@Param('id') id: number, @Req() req: CustomRequest): Promise<void> {
    await this.commandBus.execute(new DeleteBoardCardCommand(id, req.user.userId));
  }
}
