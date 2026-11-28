import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { BoardMemberQueryRepository } from '../../../infrastructure/query/board-member.query-repository';
import { BoardMemberViewDto } from '../../../api/view-dto/board-member.view-dto';
import { BoardRepository } from '../../../infrastructure/board.repository';
import { Board } from '../../../domain/board';
import { NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';

export class GetAllBoardMembersQuery {
  constructor(public readonly boardId: number) {}
}

@QueryHandler(GetAllBoardMembersQuery)
export class GetAllBoardMembersUseCase implements IQueryHandler<GetAllBoardMembersQuery, BoardMemberViewDto[]> {
  constructor(
    private readonly boardRepository: BoardRepository,
    private readonly boardMemberQueryRepository: BoardMemberQueryRepository
  ) {}

  async execute(query: GetAllBoardMembersQuery): Promise<BoardMemberViewDto[]> {
    // Проверяем, существует ли доска
    const board: Board | null = await this.boardRepository.findById(query.boardId);
    if (!board) {
      throw new NotFoundDomainException('Board not found');
    }

    return await this.boardMemberQueryRepository.findAll(query.boardId);
  }
}
