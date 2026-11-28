import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role, RoleType } from '../../domain/role';
import { User } from '../../domain/user';
import { NotFoundDomainException } from '../../../../exeptions/domain-exceptions';
import { RoleViewDto } from '../../api/view-dto/role.view-dto';
import { UserViewDto } from '../../api/view-dto/user.view-dto';

export class RoleQueryRepository {
  constructor(
    @InjectRepository(Role)
    private readonly repository: Repository<Role>
  ) {}

  async findById(id: number): Promise<RoleViewDto> {
    // Находим роль и возвращаем view-модель
    const role: Role = await this.doesExists(id);
    return RoleViewDto.mapToView(role);
  }

  async findAll(): Promise<RoleViewDto[]> {
    // Находим роль и возвращаем view-модель
    const roles: Role[] = await this.repository.find();
    return roles.map(RoleViewDto.mapToView);
  }

  async doesExists(id: number): Promise<Role> {
    // Проверяем существуем ли роль и возвращаем input-модель
    const role: Role | null = await this.repository.findOne({ where: { id } });
    if (!role) {
      throw new NotFoundDomainException(`Role with id ${id} not found`);
    }
    return role;
  }
}
