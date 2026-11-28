import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { TimeTrackingQueryRepository } from '../../../infrastructure/query/time-tracking.query-repository';
import { TotalTimeByCardViewDto } from '../../../api/view-dto/total-time-by-card.view-dto';
import { BoardService } from '../../board.service';
import { Board } from '../../../domain/board';
import { UserService } from '../../../../user-account/application/user.service';
import { User } from '../../../../user-account/domain/user';

export class GetTotalTimeByUserQuery {
  constructor(
    public readonly boardId: number,
    public readonly userId: number,
  ) {}
}

/**
 * Обработчик запроса 'GetTotalTimeByCardQuery', который получает список всех досок.
 * Если передан параметр 'fromArchive', включает в результат архивные доски.
 */
@QueryHandler(GetTotalTimeByUserQuery)
export class GetTotalTimeByUserUseCase
  implements IQueryHandler<GetTotalTimeByUserQuery, TotalTimeByCardViewDto[] | []>
{
  constructor(
    private readonly boardService: BoardService,
    private readonly userService: UserService,
    private readonly timeTrackingQueryRepository: TimeTrackingQueryRepository
  ) {}

  /**
   * Выполняет обработку запроса 'GetTotalTimeByCardQuery' и возвращает список всех досок.
   *
   * @param query - Запрос 'GetTotalTimeByCardQuery', содержащий опциональный параметр 'fromArchive'.
   *
   * @returns Промис, который разрешается массивом объектов 'BoardViewDto', содержащих представления досок.
   */
  async execute(query: GetTotalTimeByUserQuery): Promise<TotalTimeByCardViewDto[] | []> {
    const { boardId, userId } = query;
    const board: Board = await this.boardService.doesExist(boardId);
    const user: User = await this.userService.doesExist(userId);
    return await this.timeTrackingQueryRepository.findByBoardIdAndUserId(board.id, user.id);
  }
}
