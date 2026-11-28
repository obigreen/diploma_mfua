import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UserService } from '../../user.service';
import { PartialUpdateUserDto } from '../../../api/input-dto/partial-update-user.dto';
import { UserRepository } from '../../../infrastructure/user.repository';
import { User } from '../../../domain/user';
import { RoleType } from '../../../domain/role';
import { ForbiddenDomainException, NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';

export class UpdateUserCommand {
  constructor(
    public readonly id: number,
    public readonly dto: PartialUpdateUserDto,
    public readonly authUserId: number
  ) {}
}

@CommandHandler(UpdateUserCommand)
export class UpdateUserUseCase implements ICommandHandler<UpdateUserCommand> {
  constructor(
    private readonly userService: UserService,
    private readonly userRepository: UserRepository
  ) {}

  async execute(command: UpdateUserCommand): Promise<number> {
    const { id, dto, authUserId } = command;

    // Проверяем, существует ли пользователь
    const user: User | null = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundDomainException('User not found');
    }

    const authUser: User | null = await this.userRepository.findById(authUserId);
    if (!authUser) {
      throw new NotFoundDomainException('Authenticated user not found');
    }

    // Пользователь может редактировать только свои данные, супер-админ может редактировать любого пользователя
    if (authUser.id !== user.id && authUser.role.name !== RoleType.SUPER_ADMIN) {
      throw new ForbiddenDomainException(
        'You are not allowed to update this user. Users can only update their own profile, except for SUPER_ADMINs who can update any user.'
      );
    }

    // Проверяем, существует ли пользователь с таким username
    await this.userService.validateUsername(dto.username);

    // Сохраняем изменения
    await this.userService.updateUser(user, dto);
    return user.id;
  }
}
