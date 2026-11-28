import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { BoardCardCommentViewDto } from '../../../api/view-dto/board-card-comment.view-dto';
import { BoardCardCommentQueryRepository } from '../../../infrastructure/query/board-card-comment.query-repository';

export class GetBoardCardCommentQuery {
  constructor(public readonly boardCardCommentId: number) {}
}

@QueryHandler(GetBoardCardCommentQuery)
export class GetBoardCardCommentUseCase implements IQueryHandler<GetBoardCardCommentQuery, BoardCardCommentViewDto> {
  constructor(private readonly boardCardCommentQueryRepository: BoardCardCommentQueryRepository) {}

  async execute(query: GetBoardCardCommentQuery): Promise<BoardCardCommentViewDto> {
    return await this.boardCardCommentQueryRepository.findById(query.boardCardCommentId);
  }
}
