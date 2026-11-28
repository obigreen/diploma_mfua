import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Req, UseGuards } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { JwtAuthGuard } from '../../user-account/guards/bearer/jwt-auth.guard';
import { RolesGuard } from '../../user-account/guards/roles.guard';
import { Roles } from '../../../core/decorators/roles';
import { RoleType } from '../../user-account/domain/role';
import { CustomRequest } from '../../user-account/interfaces/custom-request.interface';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ErrorMessageViewDto } from '../../user-account/api/view-dto/error-message.view-dto';
import { InviteLinkViewDto } from './view-dto/invite-link.view-dto';
import { GenerateInviteLinkCommand } from '../application/commands/invite-link/generate-invite-link.useCase';
import { GetInviteLinkQuery } from '../application/queries/invite-link/get-invite-link.useCase';
import { DeleteInviteLinkCommand } from '../application/commands/invite-link/delete-invite-link.useCase';
import { ConfirmInvitationCommand } from '../application/commands/board-member/confirm-invitation.useCase';
import { GenerateInviteLinkDto } from './input-dto/invite-link/generate-invite-link.dto';

@Controller('invite-links')
export class InviteLinkController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get an invite link.',
    description:
      'Retrieve an invite link for a board. Only users with SUPER_ADMIN or ADMIN roles can access this endpoint.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved the invite link.',
    type: InviteLinkViewDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated. A valid JWT token must be provided.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'User does not have the necessary permissions. Only users with SUPER_ADMIN or ADMIN roles can access this endpoint.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Board or invite link not found.',
    type: ErrorMessageViewDto
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  @Get(':boardId')
  @HttpCode(HttpStatus.OK)
  async getInviteLink(@Param('boardId') boardId: number, @Req() req: CustomRequest): Promise<InviteLinkViewDto> {
    return await this.queryBus.execute(new GetInviteLinkQuery(boardId, req.user.userId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Confirm invitation to a specific board',
    description:
      'Allows an authenticated user to confirm their invitation to join a specific board using a valid invite code. If successful, the user is added as a board member.'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'The invitation was successfully confirmed, and the user has been added to the board.'
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'The invite code verification period has expired or the invite code is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated. A valid JWT token must be provided.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'The specified invite code or board could not be found.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'The user is already a member of this board.'
  })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @Post('/confirm-invitation')
  async confirmInvitation(@Body() dto: GenerateInviteLinkDto, @Req() req: CustomRequest): Promise<{ boardId: number }> {
    const boardId: number = await this.commandBus.execute(new ConfirmInvitationCommand(dto, req.user.userId));
    return { boardId: boardId };
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Generate an invite link',
    description:
      'Generates a unique invite link for a specific board. Only the board owner or users with sufficient permissions (SUPER_ADMIN or ADMIN) can generate an invite link. The link can be used by others to join the board.'
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The invite link was successfully generated.',
    type: InviteLinkViewDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated. A valid JWT token must be provided.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'Only the board owner or users with sufficient permissions (SUPER_ADMIN or ADMIN) can generate an invite link.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'The specified board could not be found.',
    type: ErrorMessageViewDto
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  @Post(':boardId')
  @HttpCode(HttpStatus.CREATED)
  async generateInviteLink(@Param('boardId') boardId: number, @Req() req: CustomRequest): Promise<InviteLinkViewDto> {
    return await this.commandBus.execute(new GenerateInviteLinkCommand(boardId, req.user.userId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Delete an invite link',
    description:
      'Deletes an invite link for the specified board. Only users with ADMIN or SUPER_ADMIN roles can perform this action.'
  })
  @ApiResponse({
    status: 204,
    description: 'Invite link successfully deleted'
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. User does not have permission to delete the invite link'
  })
  @ApiResponse({
    status: 404,
    description: 'Not Found. The board or invite link does not exist'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  @Delete(':boardId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteInviteLink(@Param('boardId') boardId: number, @Req() req: CustomRequest): Promise<void> {
    return await this.commandBus.execute(new DeleteInviteLinkCommand(boardId, req.user.userId));
  }
}
