import { Injectable } from '@nestjs/common';
import { BoardColumnRepository } from '../infrastructure/board-column.repository';
import { NotFoundDomainException } from '../../../exeptions/domain-exceptions';
import { BoardColumn } from '../domain/board-column';

@Injectable()
export class BoardColumnService {
  constructor(private readonly boardColumnRepository: BoardColumnRepository) {}

  /**
   * Получает колонку доски по её идентификатору.
   * Если колонка не найдена, выбрасывает исключение.
   *
   * @param boardColumnId - Идентификатор колонки доски.
   * @param fromArchive - Флаг, указывающий, следует ли искать колонку в архиве (по умолчанию 'false').
   *
   * @returns Промис, который разрешается объектом 'BoardColumn', если колонка найдена.
   * @throws {NotFoundDomainException} Если колонка с указанным 'boardColumnId' не найдена.
   */
  async doesExist(boardColumnId: number, fromArchive: boolean = false): Promise<BoardColumn> {
    const boardColumn: BoardColumn | null = await this.boardColumnRepository.findById(boardColumnId, fromArchive);
    if (!boardColumn) {
      throw new NotFoundDomainException('Board column not found');
    }

    return boardColumn;
  }
}
