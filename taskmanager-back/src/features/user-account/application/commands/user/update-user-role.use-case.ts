import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UserService } from '../../user.service';
import { UserRepository } from '../../../infrastructure/user.repository';
import { User } from '../../../domain/user';
import { ForbiddenDomainException, NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';
import { Role, RoleType } from '../../../domain/role';
import { RoleRepository } from '../../../infrastructure/role.repository';

export class UpdateUserRoleCommand {
  constructor(
    public readonly userId: number,
    public readonly roleId: number
  ) {}
}

@CommandHandler(UpdateUserRoleCommand)
export class UpdateUserRoleUseCase implements ICommandHandler<UpdateUserRoleCommand, number> {
  constructor(
    private readonly userService: UserService,
    private readonly userRepository: UserRepository,
    private readonly roleRepository: RoleRepository
  ) {}

  async execute(command: UpdateUserRoleCommand): Promise<number> {
    const { userId, roleId } = command;

    // Проверяем, существует ли пользователь с таким userId
    const user: User = await this.userService.doesExist(userId);

    // Проверяем, существует ли роль с таким roleId
    const role: Role = await this.roleRepository.doesExist(roleId);

    // Если у пользователя другая роль, то присваиваем новую
    if (user.role.id !== role.id) {
      user.role = role;
      await this.userRepository.save(user);
    }

    // Если менять нечего, то просто выходим
    return;
  }
}
