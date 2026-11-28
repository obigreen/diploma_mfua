import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UserService } from '../../user.service';
import { UserRepository } from '../../../infrastructure/user.repository';
import { User } from '../../../domain/user';
import { ForbiddenDomainException, NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';
import { RoleType } from '../../../domain/role';

export class ArchiveUserCommand {
  constructor(
    public readonly id: number,
    public readonly authUserId: number
  ) {}
}

@CommandHandler(ArchiveUserCommand)
export class ArchiveUserUseCase implements ICommandHandler<ArchiveUserCommand, number> {
  constructor(
    private readonly userService: UserService,
    private readonly userRepository: UserRepository
  ) {}

  async execute(command: ArchiveUserCommand): Promise<number> {
    const { id, authUserId } = command;

    // Проверяем, существует ли пользователь
    const user: User | null = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundDomainException('User not found');
    }

    const authUser: User | null = await this.userRepository.findById(authUserId);
    if (!authUser) {
      throw new NotFoundDomainException('Authenticated user not found');
    }

    // Пользователь может удалить только себя, SUPER_ADMIN может удалить любого пользователя
    if (authUser.id !== user.id && authUser.role.name !== RoleType.SUPER_ADMIN) {
      throw new ForbiddenDomainException(
        'You are not allowed to archive this user. Users can only archive their own account, except for SUPER_ADMIN who can archive any user.'
      );
    }

    user.deleted_at = new Date();
    const archivedUser: User = (await this.userRepository.deleteOrArchive(user.id, user, true)) as User;
    return archivedUser.id;
  }
}
