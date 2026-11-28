import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Board } from '../domain/board';

/**
 * Репозиторий для управления данными досок.
 */
export class BoardRepository {
  constructor(
    @InjectRepository(Board)
    private readonly repository: Repository<Board>
  ) {}

  /**
   * Находит запись доски по её идентификатору.
   *
   * @param id - Идентификатор доски.
   * @param fromArchive - Флаг, указывающий, следует ли искать доску среди архивных записей (по умолчанию 'false').
   *
   * @returns Промис, который разрешается объектом 'Board', если запись найдена, или 'null', если её нет.
   */
  async findById(id: number, fromArchive: boolean = false): Promise<Board | null> {
    const query: SelectQueryBuilder<Board> = this.repository
      .createQueryBuilder('board')
      .leftJoinAndSelect('board.user', 'user')
      .where('board.id = :id', { id });

    if (fromArchive) {
      query.withDeleted().andWhere('board.deleted_at IS NOT NULL');
    }

    return query.getOne();
  }

  /**
   * Сохраняет новую или обновленную доску в базе данных.
   * Также используется для восстановления ранее удаленной (заархивированной) доски.
   *
   * @param board - Объект доски для сохранения или восстановления.
   *
   * @returns Промис, который разрешается объектом 'Board', содержащим обновленные данные.
   */
  async save(board: Board): Promise<Board> {
    return await this.repository.save(board);
  }

  /**
   * Проверяет, является ли пользователь создателем указанной доски.
   *
   * @param boardId - Идентификатор доски.
   * @param userId - Идентификатор пользователя.
   * @param fromArchive - Флаг, указывающий, следует ли искать доску среди архивных записей (по умолчанию 'false').
   *
   * @returns Промис, который разрешается 'true', если пользователь является создателем доски, или 'false', если нет.
   */
  async isBoardOwner(boardId: number, userId: number, fromArchive: boolean = false): Promise<boolean> {
    const query: SelectQueryBuilder<Board> = this.repository
      .createQueryBuilder('board')
      .leftJoinAndSelect('board.user', 'user')
      .where('board.id = :boardId', { boardId })
      .andWhere('user.id = :userId', { userId });

    if (fromArchive) {
      query.withDeleted().andWhere('board.deleted_at IS NOT NULL');
    }

    return !!(await query.getOne());
  }

  /**
   * Удаляет или архивирует запись доски.
   *
   * @param id - Идентификатор доски.
   * @param board - Объект доски (необязательный параметр, используется при архивировании).
   * @param moveToArchive - Флаг, указывающий, следует ли архивировать запись ('true') или удалить окончательно ('false').
   *
   * @returns Промис, который разрешается объектом 'Board' при архивировании или 'void' при окончательном удалении.
   */
  async deleteOrArchive(id: number, board: Board = null, moveToArchive: boolean = false): Promise<Board | void> {
    if (moveToArchive) {
      // Помечает запись как удалённую, архивирует (soft delete)
      return await this.repository.save(board);
    } else {
      // Удаляет запись (hard delete)
      await this.repository.delete(id);
    }
  }
}
