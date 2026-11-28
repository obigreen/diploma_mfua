import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { RoleRepository } from '../../../infrastructure/role.repository';
import { Role } from '../../../domain/role';

export class DeleteRoleByIdCommand {
  constructor(public readonly id: number) {}
}

@CommandHandler(DeleteRoleByIdCommand)
export class DeleteRoleByIdUseCase implements ICommandHandler<DeleteRoleByIdCommand, void> {
  constructor(private readonly roleRepository: RoleRepository) {}

  async execute(command: DeleteRoleByIdCommand): Promise<void> {
    // Проверяем, существует ли роль
    const role: Role = await this.roleRepository.doesExist(command.id);

    return this.roleRepository.delete(role.id);
  }
}