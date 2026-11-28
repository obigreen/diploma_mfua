import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { UserService } from '../../../../user-account/application/user.service';
import { TimeTrackingQueryRepository } from '../../../infrastructure/query/time-tracking.query-repository';
import { TotalTimeByCardViewDto } from '../../../api/view-dto/total-time-by-card.view-dto';
import { BoardService } from '../../board.service';
import { Board } from '../../../domain/board';

export class GetTimeTrackingByUserAndBoardQuery {
  constructor(
    public readonly boardId: number,
  ) {}
}

/**
 * Обработчик запроса 'GetTimeTrackingByUserAndCardQuery', который получает список всех досок.
 * Если передан параметр 'fromArchive', включает в результат архивные доски.
 */
@QueryHandler(GetTimeTrackingByUserAndBoardQuery)
export class GetTimeTrackingByUserAndBoardUseCase
  implements IQueryHandler<GetTimeTrackingByUserAndBoardQuery, TotalTimeByCardViewDto[]>
{
  constructor(
    private readonly boardService: BoardService,
    private readonly timeTrackingQueryRepository: TimeTrackingQueryRepository,
  ) {}

  /**
   * Выполняет обработку запроса 'GetTimeTrackingByUserAndCardQuery' и возвращает список всех досок.
   *
   * @param query - Запрос 'GetTimeTrackingByUserAndCardQuery', содержащий опциональный параметр 'fromArchive'.
   *
   * @returns Промис, который разрешается массивом объектов 'BoardViewDto', содержащих представления досок.
   */
  async execute(query: GetTimeTrackingByUserAndBoardQuery): Promise<TotalTimeByCardViewDto[]> {
    const { boardId } = query;
    const board: Board = await this.boardService.doesExist(boardId);
    return await this.timeTrackingQueryRepository.findByUserAndBoard(board.id);
  }
}
