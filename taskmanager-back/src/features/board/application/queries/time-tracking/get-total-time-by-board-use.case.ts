import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { TimeTrackingQueryRepository } from '../../../infrastructure/query/time-tracking.query-repository';
import { BoardCard } from '../../../domain/board-card';
import { BoardCardService } from '../../board-card.service';
import { TotalTimeByCardViewDto } from '../../../api/view-dto/total-time-by-card.view-dto';
import { BoardService } from '../../board.service';
import { Board } from '../../../domain/board';

export class GetTotalTimeByBoardQuery {
  constructor(public readonly boardId: number) {}
}

/**
 * Обработчик запроса 'GetTotalTimeByCardQuery', который получает список всех досок.
 * Если передан параметр 'fromArchive', включает в результат архивные доски.
 */
@QueryHandler(GetTotalTimeByBoardQuery)
export class GetTotalTimeByBoardUseCase
  implements IQueryHandler<GetTotalTimeByBoardQuery, TotalTimeByCardViewDto[] | []>
{
  constructor(
    private readonly boardService: BoardService,
    private readonly timeTrackingQueryRepository: TimeTrackingQueryRepository
  ) {}

  /**
   * Выполняет обработку запроса 'GetTotalTimeByCardQuery' и возвращает список всех досок.
   *
   * @param query - Запрос 'GetTotalTimeByCardQuery', содержащий опциональный параметр 'fromArchive'.
   *
   * @returns Промис, который разрешается массивом объектов 'BoardViewDto', содержащих представления досок.
   */
  async execute(query: GetTotalTimeByBoardQuery): Promise<TotalTimeByCardViewDto[] | []> {
    const { boardId } = query;
    const board: Board = await this.boardService.doesExist(boardId);
    return await this.timeTrackingQueryRepository.findByBoardId(board.id);
  }
}
