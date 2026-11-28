import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { BoardColumnQueryRepository } from '../../../infrastructure/query/board-column.query-repository';
import { BoardColumnViewDto } from '../../../api/view-dto/board-column.view-dto';

export class GetBoardColumnQuery {
  constructor(
    public readonly id: number,
    public readonly fromArchive: boolean = false
  ) {}
}

@QueryHandler(GetBoardColumnQuery)
export class GetBoardColumnUseCase implements IQueryHandler<GetBoardColumnQuery, BoardColumnViewDto> {
  constructor(private readonly boardColumnQueryRepository: BoardColumnQueryRepository) {}

  async execute(query: GetBoardColumnQuery): Promise<BoardColumnViewDto> {
    return await this.boardColumnQueryRepository.findById(query.id, query.fromArchive);
  }
}
