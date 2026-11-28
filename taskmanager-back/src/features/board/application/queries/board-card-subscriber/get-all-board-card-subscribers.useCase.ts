import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';
import { BoardCardRepository } from '../../../infrastructure/board-card.repository';
import { BoardCard } from '../../../domain/board-card';
import { BoardCardSubscriberViewDto } from '../../../api/view-dto/board-card-subscriber.view-dto';
import { BoardCardSubscriberQueryRepository } from '../../../infrastructure/query/board-card-subscriber.query-repository';

export class GetAllBoardCardSubscribersQuery {
  constructor(public readonly boardCardId: number) {}
}

@QueryHandler(GetAllBoardCardSubscribersQuery)
export class GetAllBoardCardSubscribersUseCase
  implements IQueryHandler<GetAllBoardCardSubscribersQuery, BoardCardSubscriberViewDto[]>
{
  constructor(
    private readonly boardCardRepository: BoardCardRepository,
    private readonly boardCardSubscriberQueryRepository: BoardCardSubscriberQueryRepository
  ) {}

  async execute(query: GetAllBoardCardSubscribersQuery): Promise<BoardCardSubscriberViewDto[]> {
    // Проверяем, существует ли карточка
    const boardCard: BoardCard | null = await this.boardCardRepository.findById(query.boardCardId);
    if (!boardCard) {
      throw new NotFoundDomainException('Board card not found');
    }

    return await this.boardCardSubscriberQueryRepository.findAllForASpecificCard(boardCard.id);
  }
}
