import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { TimeTrackingViewDto } from '../../../api/view-dto/time-tracking.view-dto';
import { TimeTrackingQueryRepository } from '../../../infrastructure/query/time-tracking.query-repository';

export class GetTimeTrackingQuery {
  constructor(public readonly timeTrackingId: number) {}
}

/**
 * Обработчик запроса 'GetTimeTrackingQuery', который получает список всех досок.
 * Если передан параметр 'fromArchive', включает в результат архивные доски.
 */
@QueryHandler(GetTimeTrackingQuery)
export class GetTimeTrackingUseCase implements IQueryHandler<GetTimeTrackingQuery, TimeTrackingViewDto> {
  constructor(private readonly timeTrackingQueryRepository: TimeTrackingQueryRepository) {}

  /**
   * Выполняет обработку запроса 'GetTimeTrackingQuery' и возвращает список всех досок.
   *
   * @param query - Запрос 'GetTimeTrackingQuery', содержащий опциональный параметр 'fromArchive'.
   *
   * @returns Промис, который разрешается массивом объектов 'BoardViewDto', содержащих представления досок.
   */
  async execute(query: GetTimeTrackingQuery): Promise<TimeTrackingViewDto> {
    return await this.timeTrackingQueryRepository.findById(query.timeTrackingId);
  }
}
