import { User } from '../../domain/user';
import { ApiProperty } from '@nestjs/swagger';

export class MeViewDto {
  @ApiProperty({
    example: 1,
    description: 'Unique identifier of the user.'
  })
  userId: number;

  @ApiProperty({
    example: 1,
    description: 'Role name of the user.'
  })
  roleName: string;

  @ApiProperty({
    example: 1,
    description: 'Full name of the user.'
  })
  fullName: string;

  @ApiProperty({
    example: 'johndoe',
    description: 'The unique username of the user.'
  })
  username: string;

  @ApiProperty({
    example: 'johndoe@example.com',
    description: 'The email address of the user.'
  })
  email: string;

  static mapToView(user: User): MeViewDto {
    const userViewDto: MeViewDto = new MeViewDto();

    userViewDto.userId = user.id;
    userViewDto.fullName = user.first_name + ' ' + user.last_name;
    userViewDto.username = user.username;
    userViewDto.email = user.email;
    userViewDto.roleName = user.role.name;

    return userViewDto;
  }
}
