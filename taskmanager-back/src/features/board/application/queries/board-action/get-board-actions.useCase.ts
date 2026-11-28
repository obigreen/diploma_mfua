import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { BoardActionQueryRepository } from '../../../infrastructure/query/board-action.query-repository';
import { BoardActionViewDto } from '../../../api/view-dto/board-action.view-dto';
import { BoardService } from '../../board.service';

/**
 * Запрос на получение всех действий, связанных с указанной доской.
 * Поддерживает фильтрацию по карточке, колонке и типу действия.
 */
export class GetBoardActionsQuery {
  /**
   * @param boardId - Идентификатор доски, для которой запрашиваются действия.
   * @param actionType - (Необязательно) Тип действия для фильтрации (например, 'CREATE_CARD', 'MOVE_CARD').
   */
  constructor(
    public readonly boardId: number,
    public readonly actionType?: string
  ) {}
}

/**
 * Обработчик запроса 'GetBoardActionsQuery', который получает все действия на доске.
 */
@QueryHandler(GetBoardActionsQuery)
export class GetBoardActionsUseCase implements IQueryHandler<GetBoardActionsQuery, BoardActionViewDto[]> {
  constructor(
    private readonly boardActionQueryRepository: BoardActionQueryRepository,
    private readonly boardService: BoardService,
  ) {}

  /**
   * Выполняет запрос на получение действий по доске.
   *
   * @param query - Объект запроса, содержащий идентификаторы доски, карточки, колонки и тип действия.
   * @returns Промис, который разрешается массивом 'BoardActionViewDto'.
   * @throws {NotFoundDomainException} Если доска, карточка или колонка не найдены.
   */
  async execute(query: GetBoardActionsQuery): Promise<BoardActionViewDto[]> {
    const { boardId, actionType } = query;

    // Проверяем существование доски
    await this.boardService.doesExist(boardId);

    return this.boardActionQueryRepository.findAllByBoard(boardId, actionType);
  }
}
