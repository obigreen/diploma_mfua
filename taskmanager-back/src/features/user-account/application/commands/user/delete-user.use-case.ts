import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UserService } from '../../user.service';
import { UserRepository } from '../../../infrastructure/user.repository';
import { User } from '../../../domain/user';
import { ForbiddenDomainException, NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';
import { RoleType } from '../../../domain/role';

export class DeleteUserCommand {
  constructor(
    public readonly id: number,
    public readonly authUserId: number
  ) {}
}

@CommandHandler(DeleteUserCommand)
export class DeleteUserUseCase implements ICommandHandler<DeleteUserCommand, void> {
  constructor(
    private readonly userService: UserService,
    private readonly userRepository: UserRepository
  ) {}

  async execute(command: DeleteUserCommand): Promise<void> {
    const { id, authUserId } = command;

    // Проверяем, существует ли пользователь
    const authUser: User | null = await this.userRepository.findById(authUserId);
    if (!authUser) {
      throw new NotFoundDomainException('Authenticated user not found');
    }

    const isSuperAdmin: boolean = authUser.role.name === RoleType.SUPER_ADMIN;

    // Проверяем, существует ли пользователь
    const user: User | null = await this.userRepository.findById(id, false, isSuperAdmin);
    if (!user) {
      throw new NotFoundDomainException('User not found');
    }

    // Пользователь может удалить только себя, SUPER_ADMIN может удалить любого пользователя
    if (authUser.id !== user.id && !isSuperAdmin) {
      throw new ForbiddenDomainException(
        'You are not allowed to delete this user. Users can only delete their own account, except for SUPER_ADMIN who can delete any user.'
      );
    }

    await this.userRepository.deleteOrArchive(user.id);
  }
}
