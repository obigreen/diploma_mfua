import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UserService } from '../../user.service';
import { AuthService } from '../../auth.service';
import { CreateUserDto } from '../../../api/input-dto/create-user.dto';

export class RegisterUserCommand {
  constructor(public readonly dto: CreateUserDto) {}
}

@CommandHandler(RegisterUserCommand)
export class RegisterUserUseCase implements ICommandHandler<RegisterUserCommand> {
  constructor(
    private readonly userService: UserService,
    private readonly authService: AuthService
  ) {}

  async execute(command: RegisterUserCommand): Promise<void> {
    const userId: number = await this.userService.createUser(command.dto);
    return this.authService.register(userId);
  }
}
