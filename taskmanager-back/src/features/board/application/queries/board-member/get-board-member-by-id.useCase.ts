import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { BoardMemberQueryRepository } from '../../../infrastructure/query/board-member.query-repository';
import { BoardMemberViewDto } from '../../../api/view-dto/board-member.view-dto';

export class GetBoardMemberByIdQuery {
  constructor(public readonly id: number) {}
}

@QueryHandler(GetBoardMemberByIdQuery)
export class GetBoardMemberByIdUseCase implements IQueryHandler<GetBoardMemberByIdQuery, BoardMemberViewDto> {
  constructor(private readonly boardMemberQueryRepository: BoardMemberQueryRepository) {}

  async execute(query: GetBoardMemberByIdQuery): Promise<BoardMemberViewDto> {
    return await this.boardMemberQueryRepository.findById(query.id);
  }
}
