import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { BoardCardMemberQueryRepository } from '../../../infrastructure/query/board-card-member.query-repository';
import { BoardCardMemberViewDto } from '../../../api/view-dto/board-card-member.view-dto';

export class GetBoardCardMemberQuery {
  constructor(public readonly boardCardMemberId: number) {}
}

@QueryHandler(GetBoardCardMemberQuery)
export class GetBoardCardMemberUseCase implements IQueryHandler<GetBoardCardMemberQuery, BoardCardMemberViewDto> {
  constructor(private readonly boardCardMemberQueryRepository: BoardCardMemberQueryRepository) {}

  async execute(query: GetBoardCardMemberQuery): Promise<BoardCardMemberViewDto> {
    return await this.boardCardMemberQueryRepository.findById(query.boardCardMemberId);
  }
}
