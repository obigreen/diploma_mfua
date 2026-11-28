import { User } from '../domain/user';
import { PartialUpdateUserDto } from '../api/input-dto/partial-update-user.dto';

export class UserDto {
  id: number;
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  password_hash: string;
  created_at: Date;
  updated_at: Date;

  static mapDtoToEntity(user: User, userDto: PartialUpdateUserDto): User {
    user.first_name = userDto.firstName ?? user.first_name;
    user.last_name = userDto.lastName ?? user.last_name;
    user.username = userDto.username ?? user.username;

    return user;
  }
}
