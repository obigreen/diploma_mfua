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
  UseGuards
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateRoleDto } from './input-dto/create-role.dto';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { RoleViewDto } from './view-dto/role.view-dto';
import { ErrorMessageViewDto } from './view-dto/error-message.view-dto';
import { JwtAuthGuard } from '../guards/bearer/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../../../core/decorators/roles';
import { RoleType } from '../domain/role';
import { UpdateRoleDto } from './input-dto/update-role.dto';
import { GetRoleByIdQuery } from '../application/queries/role/get-role-by-id.use-case';
import { GetAllRolesQuery } from '../application/queries/role/get-all-roles.use-case';
import { CreateRoleCommand } from '../application/commands/role/create-role.use-case';
import { UpdateRoleCommand } from '../application/commands/role/update-role.use-case';
import { DeleteRoleByIdCommand } from '../application/commands/role/delete-role-by-id.use-case';

@Controller('roles')
export class RoleController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get role by ID',
    description: 'Retrieves the details of a specific role by its unique identifier. Only accessible by SUPER_ADMIN.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Role details retrieved successfully.',
    type: RoleViewDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'The specified role does not exist.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Access denied. Only SUPER_ADMIN is allowed to retrieve role details.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN)
  @Get(':id')
  async getRole(@Param('id') id: number): Promise<RoleViewDto> {
    return this.queryBus.execute(new GetRoleByIdQuery(id));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get all roles',
    description: 'Retrieves a list of all roles available in the system. Only accessible by SUPER_ADMIN.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of roles retrieved successfully.',
    type: [RoleViewDto]
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'No roles found in the system.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Access denied. Only SUPER_ADMIN is allowed to retrieve roles.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN)
  @Get()
  async getAllRoles(): Promise<RoleViewDto[]> {
    return this.queryBus.execute(new GetAllRolesQuery());
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create a new role',
    description: 'Allows a SUPER_ADMIN to create a new role in the system. Only predefined role types can be assigned.'
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Role successfully created.',
    type: RoleViewDto
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data. The request body contains incorrect values.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Access denied. Only SUPER_ADMIN can create new roles.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN)
  @Post()
  async createRole(@Body() dto: CreateRoleDto): Promise<RoleViewDto> {
    const roleId: number = await this.commandBus.execute(new CreateRoleCommand(dto));
    return this.queryBus.execute(new GetRoleByIdQuery(roleId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update role',
    description: 'Allows a SUPER_ADMIN to update the details of an existing role. Only predefined roles can be modified.'
  })
  @ApiBody({
    description: 'Payload containing role details to be updated.',
    type: UpdateRoleDto
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Role successfully updated. No content is returned.'
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data. The request body contains incorrect values.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Role not found. The specified role ID does not exist.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Access denied. Only SUPER_ADMIN can update roles.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch(':id')
  async updateRole(@Param('id') id: number, @Body() dto: UpdateRoleDto): Promise<void> {
    return await this.commandBus.execute(new UpdateRoleCommand(id, dto));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Delete role',
    description: 'Allows a SUPER_ADMIN to permanently delete a role from the system. This action is irreversible.'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Role successfully deleted. No content is returned.'
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data. The request parameters contain incorrect values.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Role not found. The specified role ID does not exist.',
    type: ErrorMessageViewDto
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Access denied. Only SUPER_ADMIN can delete roles.'
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SUPER_ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async deleteRole(@Param('id') id: number): Promise<void> {
    return await this.commandBus.execute(new DeleteRoleByIdCommand(id));
  }
}
