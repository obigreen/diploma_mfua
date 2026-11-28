import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { BoardMemberQueryRepository } from '../../../infrastructure/query/board-member.query-repository';
import { BoardMemberViewDto } from '../../../api/view-dto/board-member.view-dto';
import { BoardRepository } from '../../../infrastructure/board.repository';
import { UserRepository } from '../../../../user-account/infrastructure/user.repository';
import { User } from '../../../../user-account/domain/user';
import { Board } from '../../../domain/board';
import { NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';

export class GetBoardMemberQuery {
  constructor(
    public readonly boardId: number,
    public readonly userId: number
  ) {}
}

@QueryHandler(GetBoardMemberQuery)
export class GetBoardMemberUseCase implements IQueryHandler<GetBoardMemberQuery, BoardMemberViewDto> {
  constructor(
    private readonly boardRepository: BoardRepository,
    private readonly userRepository: UserRepository,
    private readonly boardMemberQueryRepository: BoardMemberQueryRepository
  ) {}

  async execute(query: GetBoardMemberQuery): Promise<BoardMemberViewDto> {
    const { boardId, userId } = query;

    // Проверяем, существует ли доска
    const board: Board | null = await this.boardRepository.findById(boardId);
    if (!board) {
      throw new NotFoundDomainException('Board not found');
    }

    // Проверяем, существует ли пользователь
    const user: User | null = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundDomainException('User not found');
    }

    // Находим участника доски
    return await this.boardMemberQueryRepository.findByBoardIdAndUserId(query.boardId, query.userId);
  }
}
