import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetWithQueryParams } from '../../../dto/get-with-query-params.input-dto';
import { BoardCardViewDto } from '../../../api/view-dto/board-card.view-dto';
import { BoardCardQueryRepository } from '../../../infrastructure/query/board-card.query-repository';
import { Board } from '../../../domain/board';
import { BoardService } from '../../board.service';

export class GetAllBoardCardsQuery {
  constructor(
    public readonly boardId: number,
    public readonly queryDto: GetWithQueryParams
  ) {}
}

/**
 * Обработчик запроса 'GetAllBoardCardsQuery', который получает список всех карточек для указанной доски.
 */
@QueryHandler(GetAllBoardCardsQuery)
export class GetAllBoardCardsUseCase implements IQueryHandler<GetAllBoardCardsQuery, BoardCardViewDto[]> {
  constructor(
    private readonly boardCardQueryRepository: BoardCardQueryRepository,
    private readonly boardService: BoardService
  ) {}

  /**
   * Выполняет обработку запроса 'GetAllBoardCardsQuery' и возвращает список карточек доски.
   *
   * @param query - Запрос 'GetAllBoardCardsQuery', содержащий идентификатор доски и флаг архивного поиска.
   * @returns Промис, который разрешается массивом объектов 'BoardCardViewDto', содержащих представления карточек.
   *
   * @throws {NotFoundDomainException} Если указанная доска не найдена.
   */
  async execute(query: GetAllBoardCardsQuery): Promise<BoardCardViewDto[]> {
    const { boardId, queryDto } = query;

    // Проверяем, существует ли доска
    const board: Board = await this.boardService.doesExist(boardId);
    return await this.boardCardQueryRepository.findAll(board.id, queryDto.fromArchive);
  }
}
