import { PartialType } from '@nestjs/mapped-types';
import { UpdateRoleDto } from './update-role.dto';

export class PartialUpdateRoleDto extends PartialType(UpdateRoleDto) {}
