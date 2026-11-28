import { User } from '../domain/user';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';

/**
 * Репозиторий для управления данными пользователей.
 */
export class UserRepository {
  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>
  ) {}

  /**
   * Сохраняет нового или обновленного пользователя в базе данных.
   * Также используется для восстановления ранее удаленного (заархивированного) пользователя.
   *
   * @param user - Объект пользователя для сохранения или восстановления.
   * @returns Промис, который разрешается объектом 'User', содержащим обновленные данные.
   */
  async save(user: User): Promise<User> {
    return await this.repository.save(user);
  }

  /**
   * Находит пользователя по его идентификатору.
   *
   * @param id - Идентификатор пользователя.
   * @param fromArchive - Флаг, указывающий, следует ли искать пользователя среди архивных записей (по умолчанию 'false').
   * @param isSuperAdmin - Флаг, указывающий, следует ли искать пользователя среди архивных записей (по умолчанию 'false').
   * @returns Промис, который разрешается объектом 'User', если пользователь найден, или 'null', если запись отсутствует.
   */
  async findById(id: number, fromArchive: boolean = false, isSuperAdmin: boolean = false): Promise<User | null> {
    const query: SelectQueryBuilder<User> = await this.repository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.id = :id', { id });

    if (fromArchive) {
      query.withDeleted().andWhere('user.deleted_at IS NOT NULL');
    }

    if (isSuperAdmin) {
      query.withDeleted();
    }

    return query.getOne();
  }

  async findByEmailOrUsername(usernameOrEmail: string): Promise<User | null> {
    return await this.repository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.username = :username', { username: usernameOrEmail })
      .orWhere('user.email = :email', { email: usernameOrEmail })
      .getOne();
  }

  // Удаляет запись или архивирует запись
  async deleteOrArchive(id: number, user: User = null, moveToArchive: boolean = false): Promise<User | void> {
    if (moveToArchive) {
      // Помечает запись как удалённую, архивирует (soft delete)
      return await this.repository.save(user);
    } else {
      // Удаляет запись (hard delete)
      await this.repository.delete(id);
    }
  }
}
