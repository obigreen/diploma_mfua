import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BoardColumn } from '../domain/board-column';
import { Board } from '../domain/board';

export class BoardColumnRepository {
  constructor(
    @InjectRepository(BoardColumn)
    private readonly repository: Repository<BoardColumn>
  ) {}

  async findById(id: number, fromArchive: boolean = false): Promise<BoardColumn | null> {
    const query = this.repository
      .createQueryBuilder('board_column')
      .leftJoinAndSelect('board_column.board', 'board')
      .leftJoinAndSelect('board.user', 'user')
      .where('board_column.id = :id', { id });

    if (fromArchive) {
      query.withDeleted().andWhere('board_column.deleted_at IS NOT NULL'); // Включаем удалённые записи
    }

    return await query.getOne();
  }

  // Создает запись для новой колонки
  async create(board: Board, columnData: Partial<BoardColumn>): Promise<BoardColumn> {
    const boardId: number = board.id;

    // Получаем максимальное значение order для колонок на этой доске
    const maxOrder = await this.repository
      .createQueryBuilder('board_column')
      .select('MAX(board_column.order)', 'max')
      .where('board_column.board.id = :boardId', { boardId })
      .getRawOne();

    const maxOrderValue: number = maxOrder.max !== null ? parseInt(maxOrder.max, 10) : 0;

    // Создаём новый объект BoardColumn
    const newColumn: BoardColumn = this.repository.create({
      ...columnData,
      board,
      order: maxOrderValue + 1
    });

    return await this.repository.save(newColumn);
  }

  // Обновляет переданные поля у колонки
  async update(id: number, updateData: Partial<BoardColumn>): Promise<void> {
    await this.repository.createQueryBuilder().update(BoardColumn).set(updateData).where('id = :id', { id }).execute();
  }

  // Удаляет запись или архивирует запись
  async deleteOrArchive(id: number, boardColumn: BoardColumn = null, moveToArchive: boolean = false): Promise<BoardColumn | void> {
    if (moveToArchive) {
      // Помечает запись как удалённую, архивирует (soft delete)
      return await this.repository.save(boardColumn);
    } else {
      // Удаляет запись (hard delete)
      await this.repository.delete(id);
    }
  }

  // Восстанавливает ранее удалённую запись
  async restore(boardColumn: BoardColumn): Promise<BoardColumn> {
    return await this.repository.save(boardColumn);
  }
}
