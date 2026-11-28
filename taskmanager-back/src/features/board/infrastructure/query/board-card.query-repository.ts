import { InjectRepository } from '@nestjs/typeorm';
import { NotFoundDomainException } from '../../../../exeptions/domain-exceptions';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { BoardCard } from '../../domain/board-card';
import { BoardCardViewDto } from '../../api/view-dto/board-card.view-dto';

/**
 * Репозиторий для маппинга данных карточек доски.
 * Отвечает за преобразование данных из базы в представление.
 */
export class BoardCardQueryRepository {
  constructor(
    @InjectRepository(BoardCard)
    private readonly repository: Repository<BoardCard>
  ) {}

  /**
   * Находит карточку на доске по её идентификатору и возвращает представление в формате 'BoardCardViewDto'.
   * Если 'fromArchive = true', ищет карточку среди архивных записей.
   *
   * @param id - Идентификатор карточки.
   * @param fromArchive - Флаг, указывающий, следует ли искать карточку в архиве (по умолчанию 'false').
   *
   * @returns Промис, который разрешается объектом 'BoardCardViewDto', содержащим представление карточки.
   * @throws {NotFoundDomainException} Если карточка с указанным 'id' не найдена.
   */
  async findById(id: number, fromArchive: boolean = false): Promise<BoardCardViewDto> {
    const query: SelectQueryBuilder<BoardCard> = this.repository
      .createQueryBuilder('board_card')
      .leftJoinAndSelect('board_card.board_column', 'board_column')
      .leftJoinAndSelect('board_card.user', 'user')
      .where('board_card.id = :id', { id });

    if (fromArchive) {
      query.withDeleted().andWhere('board_card.deleted_at IS NOT NULL');
    }

    const boardCard: BoardCard | null = await query.getOne();
    if (!boardCard) {
      throw new NotFoundDomainException('Board card not found');
    }

    return BoardCardViewDto.mapToView(boardCard);
  }
//...
  /**
   * Находит и возвращает список всех карточек на указанной доске в формате 'BoardCardViewDto'.
   * Если 'fromArchive = true', включает в результат архивные карточки.
   *
   * @param boardId - Идентификатор доски, для которой загружаются карточки.
   * @param fromArchive - Флаг, указывающий, следует ли включать архивные карточки (по умолчанию 'false').
   *
   * @returns Промис, который разрешается массивом объектов 'BoardCardViewDto', содержащих представления карточек.
   */
  async findAll(boardId: number, fromArchive: boolean = false): Promise<BoardCardViewDto[]> {
    const query: SelectQueryBuilder<BoardCard> = this.repository
      .createQueryBuilder('board_card')
      .leftJoinAndSelect('board_card.board_column', 'board_column')
      .leftJoinAndSelect('board_column.board', 'board')
      .leftJoinAndSelect('board_card.user', 'user')
      .where('board.id = :boardId', { boardId });

    if (fromArchive) {
      query.withDeleted().andWhere('board_card.deleted_at IS NOT NULL');
    }

    const boardCards: BoardCard[] = await query.getMany();
    return boardCards.map(BoardCardViewDto.mapToView);
  }
}
