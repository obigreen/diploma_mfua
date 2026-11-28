import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { BoardCard } from '../domain/board-card';

/**
 * Репозиторий для управления данными карточек доски.
 */
export class BoardCardRepository {
  constructor(
    @InjectRepository(BoardCard)
    private readonly repository: Repository<BoardCard>
  ) {}

  /**
   * Находит карточку на доске по её идентификатору.
   *
   * @param id - Идентификатор карточки.
   * @param fromArchive - Флаг, указывающий, следует ли искать карточку в архиве (по умолчанию 'false').
   *
   * @returns Промис, который разрешается объектом 'BoardCard', если карточка найдена, или 'null', если карточка не существует.
   */
  async findById(id: number, fromArchive: boolean = false): Promise<BoardCard | null> {
    const query: SelectQueryBuilder<BoardCard> = this.repository
      .createQueryBuilder('board_card')
      .leftJoinAndSelect('board_card.user', 'user')
      .leftJoinAndSelect('board_card.board_column', 'board_column')
      .leftJoinAndSelect('board_column.board', 'board')
      .leftJoinAndSelect('board.user', 'user AS board_user')
      .where('board_card.id = :id', { id });

    if (fromArchive) {
      query.withDeleted().andWhere('board_card.deleted_at IS NOT NULL');
    }

    return query.getOne();
  }

  /**
   * Сохраняет новую карточку в базе данных.
   *
   * @param boardCard - Данные карточки.
   *
   * @returns Промис, который разрешается объектом 'BoardCard'.
   */
  async save(boardCard: BoardCard): Promise<BoardCard> {
    return this.repository.save(boardCard);
  }

  /**
   * Получает максимальное значение 'order' для карточек в указанной колонке.
   *
   * @param boardColumnId - Идентификатор колонки.
   *
   * @returns Промис с максимальным 'order' (если карточек нет, возвращает '0').
   */
  async getMaxOrderInBoardColumn(boardColumnId: number): Promise<number> {
    const maxOrder = await this.repository
      .createQueryBuilder('board_card')
      .select('MAX(board_card.order)', 'max')
      .leftJoin('board_card.board_column', 'board_column')
      .where('board_column.id = :boardColumnId', { boardColumnId })
      .getRawOne();

    return maxOrder.max !== null ? parseInt(maxOrder.max, 10) : 0;
  }

  /**
   * Проверяет, является ли пользователь создателем указанной карточки.
   *
   * @param id - Идентификатор карточки.
   * @param userId - Идентификатор пользователя.
   *
   * @returns Промис, который разрешается 'true', если пользователь является создателем карточки, или 'false', если нет.
   */
  async checkUserAccess(id: number, userId: number): Promise<boolean> {
    const boardCard: BoardCard = await this.repository
      .createQueryBuilder('board_card')
      .leftJoinAndSelect('board_card.user', 'user')
      .where('board_card.id = :id', { id })
      .where('user.id = :userId', { userId })
      .getOne();

    return !!boardCard;
  }

  /**
   * Удаляет или архивирует карточку.
   *
   * @param id - Идентификатор карточки.
   * @param boardCard - Объект карточки (используется при архивировании).
   * @param moveToArchive - Флаг, указывающий, следует ли архивировать карточку ('true') или удалить окончательно ('false').
   *
   * @returns Промис, который разрешается объектом 'BoardCard', если карточка была архивирована, или 'void', если она была удалена.
   */
  async deleteOrArchive(id: number, boardCard: BoardCard, moveToArchive: boolean = false): Promise<void | BoardCard> {
    if (moveToArchive) {
      // Помечает запись как удалённую, архивирует (soft delete)
      return await this.repository.save(boardCard);
    } else {
      // Удаляет запись (hard delete)
      await this.repository.delete(id);
    }
  }
}
