import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UserService } from '../../user.service';
import { UserRepository } from '../../../infrastructure/user.repository';
import { User } from '../../../domain/user';
import { ForbiddenDomainException, NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';
import { RoleType } from '../../../domain/role';

export class RestoreUserCommand {
  constructor(
    public readonly id: number,
    public readonly authUserId: number
  ) {}
}

@CommandHandler(RestoreUserCommand)
export class RestoreUserUseCase implements ICommandHandler<RestoreUserCommand, number> {
  constructor(
    private readonly userService: UserService,
    private readonly userRepository: UserRepository
  ) {}

  async execute(command: RestoreUserCommand): Promise<number> {
    const { id, authUserId } = command;
    // Проверяем, существует ли пользователь
    const user: User | null = await this.userRepository.findById(id, true);
    if (!user) {
      throw new NotFoundDomainException('User not found in the archived');
    }

    let authUser: User | null;
    if (user.id !== authUserId) {
      authUser = await this.userRepository.findById(authUserId);
      if (!authUser) {
        throw new NotFoundDomainException('Authenticated user not found');
      }
    }

    // Пользователь может восстановить только себя, SUPER_ADMIN может восстановить любого пользователя
    if (authUser && authUser.id !== user.id && authUser.role.name !== RoleType.SUPER_ADMIN) {
      throw new ForbiddenDomainException(
        'You are not allowed to restore this user. Users can only restore their own account, except for SUPER_ADMIN who can restore any user.'
      );
    }

    user.deleted_at = null;
    const restoredUser: User = (await this.userRepository.save(user)) as User;
    return restoredUser.id;
  }
}
