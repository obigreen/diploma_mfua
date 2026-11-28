import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { BoardCardSubscriberQueryRepository } from '../../../infrastructure/query/board-card-subscriber.query-repository';
import { BoardCardSubscriberViewDto } from '../../../api/view-dto/board-card-subscriber.view-dto';

export class GetBoardCardSubscriberQuery {
  constructor(
    public readonly boardCardId: number,
    public readonly userId: number
  ) {}
}

@QueryHandler(GetBoardCardSubscriberQuery)
export class GetBoardCardSubscriberUseCase
  implements IQueryHandler<GetBoardCardSubscriberQuery, BoardCardSubscriberViewDto>
{
  constructor(private readonly boardCardSubscriberQueryRepository: BoardCardSubscriberQueryRepository) {}

  async execute(query: GetBoardCardSubscriberQuery): Promise<BoardCardSubscriberViewDto> {
    // Находим участника карточки
    return await this.boardCardSubscriberQueryRepository.findById(query.boardCardId, query.userId);
  }
}
