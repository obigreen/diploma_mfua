import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { BoardQueryRepository } from '../../../infrastructure/query/board.query-repository';
import { BoardViewDto } from '../../../api/view-dto/board.view-dto';

export class GetBoardQuery {
  constructor(
    public readonly id: number,
    public readonly fromArchive: boolean = false
  ) {}
}

/**
 * Обработчик запроса 'GetBoardQuery', который получает данные о конкретной доске.
 */
@QueryHandler(GetBoardQuery)
export class GetBoardUseCase implements IQueryHandler<GetBoardQuery, BoardViewDto> {
  constructor(private readonly boardQueryRepository: BoardQueryRepository) {}

  /**
   * Выполняет обработку запроса 'GetBoardQuery' и возвращает данные о доске.
   *
   * @param query - Запрос 'GetBoardQuery', содержащий идентификатор доски и флаг архивного поиска.
   *
   * @returns Промис, который разрешается объектом 'BoardViewDto', содержащим представление доски.
   */
  async execute(query: GetBoardQuery): Promise<BoardViewDto> {
    return await this.boardQueryRepository.findById(query.id, query.fromArchive);
  }
}
