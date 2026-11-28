import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { BoardCardQueryRepository } from '../../../infrastructure/query/board-card.query-repository';
import { BoardCardViewDto } from '../../../api/view-dto/board-card.view-dto';

export class GetBoardCardQuery {
  constructor(
    public readonly id: number,
    public readonly fromArchive: boolean = false
  ) {}
}

/**
 * Обработчик запроса 'GetBoardCardQuery', который получает данные о конкретной карточке на доске.
 */
@QueryHandler(GetBoardCardQuery)
export class GetBoardCardUseCase implements IQueryHandler<GetBoardCardQuery, BoardCardViewDto> {
  constructor(private readonly boardCardQueryRepository: BoardCardQueryRepository) {}

  /**
   * Выполняет обработку запроса 'GetBoardCardQuery' и возвращает данные о карточке.
   *
   * @param query - Запрос 'GetBoardCardQuery', содержащий идентификатор карточки и флаг архивного поиска.
   *
   * @returns Промис, который разрешается объектом 'BoardCardViewDto', содержащим представление карточки.
   */
  async execute(query: GetBoardCardQuery): Promise<BoardCardViewDto> {
    return await this.boardCardQueryRepository.findById(query.id, query.fromArchive);
  }
}
