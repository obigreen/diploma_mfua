import { CreateUserDto } from '../../../api/input-dto/create-user.dto';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UserService } from '../../user.service';

export class CreateUserCommand {
  constructor(
    public readonly dto: CreateUserDto,
    public readonly isAdmin?: boolean
  ) {}
}

@CommandHandler(CreateUserCommand)
export class CreateUserUseCase implements ICommandHandler<CreateUserCommand, number> {
  constructor(private readonly userService: UserService) {}

  async execute(command: CreateUserCommand): Promise<number> {
    return this.userService.createUser(command.dto, command.isAdmin);
  }
}
