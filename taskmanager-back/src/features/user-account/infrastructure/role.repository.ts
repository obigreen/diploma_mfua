import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role, RoleType } from '../domain/role';
import { NotFoundDomainException } from '../../../exeptions/domain-exceptions';

export class RoleRepository {
  constructor(
    @InjectRepository(Role)
    private readonly repository: Repository<Role>
  ) {}

  async findByName(name: RoleType): Promise<Role | null> {
    return this.repository.createQueryBuilder('role').where('role.name = :name', { name }).getOne();
  }

  async save(role: Role): Promise<Role> {
    return await this.repository.save(role);
  }

  async delete(id: number): Promise<void> {
    await this.repository.createQueryBuilder('role').delete().where('id = :id', { id }).execute();
  }

  async doesExist(id: number): Promise<Role> {
    // Проверяем существуем ли роль и возвращаем input-модель
    const role: Role | null = await this.repository.findOne({ where: { id } });
    if (!role) {
      throw new NotFoundDomainException(`Role not found`);
    }
    return role;
  }
}
