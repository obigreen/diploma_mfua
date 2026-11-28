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
import { CreateUserDto } from './input-dto/create-user.dto';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { UserViewDto } from './view-dto/user.view-dto';
import { PartialUpdateUserDto } from './input-dto/partial-update-user.dto';
import { JwtAuthGuard } from '../guards/bearer/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../../../core/decorators/roles';
import { RoleType } from '../domain/role';
import { ErrorMessageViewDto } from './view-dto/error-message.view-dto';
import { CreateUserCommand } from '../application/commands/user/create-user.use-case';
import { GetUserByIdQuery } from '../application/queries/user/get-user-by-id.use-case';
import { UpdateUserCommand } from '../application/commands/user/update-user.use-case';
import { GetAllUsersQuery } from '../application/queries/user/get-all-users.use-case';
import { CustomRequest } from '../interfaces/custom-request.interface';
import { UpdateUserDto } from './input-dto/update-user.dto';
import { ArchiveUserCommand } from '../application/commands/user/archive-user.use-case';
import { GetWithQueryParams } from '../../board/dto/get-with-query-params.input-dto';
import { RestoreUserCommand } from '../application/commands/user/restore-user.use-case';
import { DeleteUserCommand } from '../application/commands/user/delete-user.use-case';
import { UpdateUserRoleCommand } from '../application/commands/user/update-user-role.use-case';

@Controller('users')
export class UserController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get user by ID',
    description: 'Allows an admin or SUPER_ADMIN to retrieve user details by their unique ID.'
  })
  @ApiQuery({
    name: 'fromArchive',
    description: 'Optional parameter to filter user that is archived. Pass true to get only archived user.',
    required: false,
    type: Boolean,
    example: true
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User details retrieved successfully.',
    type: UserViewDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found. The provided user ID does not exist.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'The user does not have permission to access this endpoint.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  @Get(':id')
  getUserById(@Param('id') id: number, @Query() query: GetWithQueryParams): Promise<UserViewDto> {
    return this.queryBus.execute(new GetUserByIdQuery(id, query.fromArchive));
  }
  @ApiBearerAuth()
  @ApiQuery({
    name: 'fromArchive',
    description: 'Optional parameter to filter users that are archived. Pass true to get only archived users.',
    required: false,
    type: Boolean,
    example: true
  })
  @ApiOperation({
    summary: 'Get all users',
    description: 'Allows an admin or SUPER_ADMIN to retrieve a list of all registered users.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of users retrieved successfully.',
    type: [UserViewDto]
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'The user does not have permission to access this endpoint.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  @Get()
  getAllUsers(@Query() query: GetWithQueryParams): Promise<UserViewDto[]> {
    return this.queryBus.execute(new GetAllUsersQuery(query));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create a new user',
    description: 'Allows an admin or SUPER_ADMIN to create a new user with the specified details.'
  })
  @ApiBody({
    description: 'User creation payload containing required user details.',
    type: CreateUserDto
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'The user has been successfully created.',
    type: UserViewDto
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data. The provided values do not meet validation requirements.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found. The specified user does not exist.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'The user does not have permission to create a new user.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.ADMIN)
  @Post()
  async createUser(@Body() dto: CreateUserDto): Promise<UserViewDto> {
    const userId: number = await this.commandBus.execute(new CreateUserCommand(dto, true));
    return this.queryBus.execute(new GetUserByIdQuery(userId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update user details',
    description: 'Allows an admin or SUPER_ADMIN to update an existing user’s details. Partial updates are allowed.'
  })
  @ApiBody({
    description: 'Payload containing user details to update. Only specified fields will be updated.',
    type: UpdateUserDto
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'The user was successfully updated.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found. The specified user ID does not exist.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'The user does not have permission to update this user.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.USER)
  @HttpCode(HttpStatus.OK)
  @Patch(':id')
  async updateUser(
    @Param('id') id: number,
    @Body() dto: PartialUpdateUserDto,
    @Req() req: CustomRequest
  ): Promise<void> {
    const userId: number = await this.commandBus.execute(new UpdateUserCommand(id, dto, req.user.userId));
    return await this.queryBus.execute(new GetUserByIdQuery(userId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Archive user',
    description: 'Allows an admin or SUPER_ADMIN to Archive a user from the system. This action is irreversible.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User successfully archived. No content is returned.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found. The provided user ID does not exist.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'The user does not have permission to archive this user.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.USER)
  @HttpCode(HttpStatus.OK)
  @Patch(':id/archive')
  async archiveUser(@Param('id') id: number, @Req() req: CustomRequest): Promise<UserViewDto> {
    const archivedUserId: number = await this.commandBus.execute(new ArchiveUserCommand(id, req.user.userId));
    return await this.queryBus.execute(new GetUserByIdQuery(archivedUserId, true));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Restore user',
    description:
      'Allows a user to restore their own account, or SUPER_ADMIN to restore any user. This action reactivates the user without losing any previous data.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User successfully restored.',
    type: UserViewDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found or not deleted. The provided user ID does not exist or is not marked as deleted.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'The user does not have permission to restore this account. Users can only restore their own accounts unless they are SUPER_ADMIN.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN, RoleType.USER)
  @HttpCode(HttpStatus.OK)
  @Patch(':id/restore')
  async restoreUser(@Param('id') id: number, @Req() req: CustomRequest): Promise<UserViewDto> {
    const restoredUserId: number = await this.commandBus.execute(new RestoreUserCommand(id, req.user.userId));
    return await this.queryBus.execute(new GetUserByIdQuery(restoredUserId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Delete a user',
    description:
      'Allows a SUPER_ADMIN to delete a user from the system. This action is irreversible and will remove all associated data.'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'User successfully deleted. No content is returned.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found. The provided user ID does not exist.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authenticated or the access token is invalid.'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Only SUPER_ADMIN is allowed to delete users.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async deleteUser(@Param('id') id: number, @Req() req: CustomRequest): Promise<void> {
    return await this.commandBus.execute(new DeleteUserCommand(id, req.user.userId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update user role',
    description: 'Allows a SUPER_ADMIN to update the role of a specific user. Only predefined roles can be assigned.'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'User role updated successfully. No content is returned.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'The specified user or role does not exist.',
    type: [ErrorMessageViewDto]
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Access denied. Only SUPER_ADMIN can update user roles.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch(':userId/role/:roleId')
  async updateUserRole(@Param('userId') userId: number, @Param('roleId') roleId: number): Promise<void> {
    await this.commandBus.execute(new UpdateUserRoleCommand(userId, roleId));
  }
}
