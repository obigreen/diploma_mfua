import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { RoleType } from '../../domain/role';
import { IsStringWithTrim } from '../../../../core/decorators/is-string-with-trim';

export class CreateRoleDto {
  @ApiProperty({
    example: 'admin',
    description: 'The unique name of the role (e.g., admin, user, super-admin)'
  })
  @IsString()
  @IsNotEmpty()
  @IsEnum(RoleType, { message: 'name must be super-admin, admin, or user' })
  name: RoleType;

  @ApiProperty({
    example: 'Administrator role with full access to the system',
    description: 'A brief description of the role, explaining its purpose and permissions'
  })
  @IsStringWithTrim(1, 100)
  @IsNotEmpty()
  description: string;
}
