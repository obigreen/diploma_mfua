import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { RoleService } from '../../role.service';
import { RoleRepository } from '../../../infrastructure/role.repository';
import { Role } from '../../../domain/role';
import { UpdateRoleDto } from '../../../api/input-dto/update-role.dto';

export class UpdateRoleCommand {
  constructor(
      public readonly id: number,
      public readonly dto: UpdateRoleDto
  ) {}
}

@CommandHandler(UpdateRoleCommand)
export class UpdateRoleUseCase implements ICommandHandler<UpdateRoleCommand> {
  constructor(
    private readonly roleService: RoleService,
    private readonly roleRepository: RoleRepository
  ) {}

  async execute(command: UpdateRoleCommand): Promise<void> {
    const { id, dto } = command;

    // Проверяем, существует ли роль
    const role: Role = await this.roleRepository.doesExist(id);

    if (role.name !== dto.name) {
      // Проверяем, существует ли роль с таким же названием
      await this.roleService.doesExistsWithName(dto.name);
      role.name = dto.name;
    }

    if (role.description !== dto.description) {
      role.description = dto.description;
    }

    // Сохраняем изменения
    await this.roleRepository.save(role);
  }
}
