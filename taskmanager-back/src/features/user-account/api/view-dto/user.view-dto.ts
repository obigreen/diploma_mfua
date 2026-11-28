import { User } from '../../domain/user';
import { ApiProperty } from '@nestjs/swagger';

export class UserViewDto {
  @ApiProperty({
    example: 1,
    description: 'Unique identifier of the user'
  })
  id: number;

  @ApiProperty({
    example: 'John',
    description: 'First name of the user'
  })
  firstName: string;

  @ApiProperty({
    example: 'Doe',
    description: 'Last name of the user'
  })
  lastName: string;

  @ApiProperty({
    example: 'johndoe',
    description: 'Unique username of the user'
  })
  username: string;

  @ApiProperty({
    example: 'johndoe@example.com',
    description: 'Unique email address of the user'
  })
  email: string;

  @ApiProperty({
    example: 'user',
    description: 'Role of the user'
  })
  roleName: string;

  @ApiProperty({
    example: '2025-01-13T12:00:00Z',
    description: 'The date and time when the user was created (ISO 8601 format)'
  })
  createdAt: string;

  static mapToView(user: User): UserViewDto {
    const userViewDto: UserViewDto = new UserViewDto();

    userViewDto.id = user.id;
    userViewDto.firstName = user.first_name;
    userViewDto.lastName = user.last_name;
    userViewDto.username = user.username;
    userViewDto.email = user.email;
    userViewDto.roleName = user.role.name;
    userViewDto.createdAt = user.created_at.toISOString();

    return userViewDto;
  }
}
