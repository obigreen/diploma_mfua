import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { TimeTrackingViewDto } from '../../../api/view-dto/time-tracking.view-dto';
import { TimeTrackingQueryRepository } from '../../../infrastructure/query/time-tracking.query-repository';

export class GetAllTimeTrackingsQuery {
  constructor() {}
}

@QueryHandler(GetAllTimeTrackingsQuery)
export class GetAllTimeTrackingsUseCase implements IQueryHandler<GetAllTimeTrackingsQuery, TimeTrackingViewDto[]> {
  constructor(private readonly timeTrackingQueryRepository: TimeTrackingQueryRepository) {}

  async execute(): Promise<TimeTrackingViewDto[]> {
    return await this.timeTrackingQueryRepository.findAll();
  }
}
