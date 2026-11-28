import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { BoardColumnQueryRepository } from '../../../infrastructure/query/board-column.query-repository';
import { BoardColumnViewDto } from '../../../api/view-dto/board-column.view-dto';
import { Board } from '../../../domain/board';
import { NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';
import { BoardRepository } from '../../../infrastructure/board.repository';
import { GetWithQueryParams } from '../../../dto/get-with-query-params.input-dto';

export class GetBoardColumnsForSpecificBoardQuery {
  constructor(
    public readonly boardId: number,
    public readonly queryDto: GetWithQueryParams
  ) {}
}

@QueryHandler(GetBoardColumnsForSpecificBoardQuery)
export class GetBoardColumnsForSpecificBoardUseCase
  implements IQueryHandler<GetBoardColumnsForSpecificBoardQuery, BoardColumnViewDto[]>
{
  constructor(
    private readonly boardRepository: BoardRepository,
    private readonly boardColumnQueryRepository: BoardColumnQueryRepository
  ) {}

  async execute(query: GetBoardColumnsForSpecificBoardQuery): Promise<BoardColumnViewDto[]> {
    const { boardId, queryDto } = query;
    const board: Board = await this.boardRepository.findById(boardId);
    if (!board) {
      throw new NotFoundDomainException('Board not found');
    }

    return await this.boardColumnQueryRepository.findAll(boardId, queryDto?.fromArchive ?? false);
  }
}
