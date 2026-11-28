import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateRoleDto } from '../../../api/input-dto/create-role.dto';
import { RoleRepository } from '../../../infrastructure/role.repository';
import { Role } from '../../../domain/role';
import { BadRequestDomainException } from '../../../../../exeptions/domain-exceptions';

export class CreateRoleCommand {
  constructor(public readonly dto: CreateRoleDto) {}
}

@CommandHandler(CreateRoleCommand)
export class CreateRoleUseCase implements ICommandHandler<CreateRoleCommand, number> {
  constructor(private readonly roleRepository: RoleRepository) {}

  async execute(command: CreateRoleCommand): Promise<number> {
    const { name, description } = command.dto;

    // Проверяем, что роль с таким name не была создана ранее
    const doesRoleExists: Role | null = await this.roleRepository.findByName(name);
    if (doesRoleExists) {
      throw new BadRequestDomainException('Role with the same name is already exist', 'name');
    }

    // Создаем новую роль
    const role: Role = new Role();
    role.name = name;
    role.description = description;

    // Сохраняем роль в бд и возвращаем id
    const newRole: Role = await this.roleRepository.save(role);
    return newRole.id;
  }
}
