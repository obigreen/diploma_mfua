import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ForbiddenDomainException, NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';
import { BoardCardMemberViewDto } from '../../../api/view-dto/board-card-member.view-dto';
import { BoardCardMemberQueryRepository } from '../../../infrastructure/query/board-card-member.query-repository';
import { User } from '../../../../user-account/domain/user';
import { UserRepository } from '../../../../user-account/infrastructure/user.repository';
import { BoardMemberRepository } from '../../../infrastructure/board-member.repository';
import { BoardMember } from '../../../domain/board-member';
import { RoleType } from '../../../../user-account/domain/role';
import { BoardRepository } from '../../../infrastructure/board.repository';
import { Board } from '../../../domain/board';

export class GetAllBoardCardMembersQuery {
  constructor(
    public readonly boardCardId: number,
    public readonly userId: number
  ) {}
}

@QueryHandler(GetAllBoardCardMembersQuery)
export class GetAllBoardCardMembersUseCase
  implements IQueryHandler<GetAllBoardCardMembersQuery, BoardCardMemberViewDto[]>
{
  constructor(
    private readonly userRepository: UserRepository,
    private readonly boardMemberRepository: BoardMemberRepository,
    private readonly boardRepository: BoardRepository,
    private readonly boardCardMemberQueryRepository: BoardCardMemberQueryRepository
  ) {}

  async execute(query: GetAllBoardCardMembersQuery): Promise<BoardCardMemberViewDto[]> {
    // Проверяем, существует ли доска
    const board: Board | null = await this.boardRepository.findById(query.boardCardId);
    if (!board) {
      throw new NotFoundDomainException('Board not found');
    }

    // Проверяем, существует ли пользователь
    const user: User | null = await this.userRepository.findById(query.userId);
    if (!user) {
      throw new NotFoundDomainException('User not found');
    }

    const doesExistBoardMember: BoardMember = await this.boardMemberRepository.findByBoardIdAndUserId(
      board.id,
      query.userId
    );
    if (!doesExistBoardMember && user.role.name !== RoleType.SUPER_ADMIN) {
      throw new ForbiddenDomainException('Only board member or SUPER_ADMIN can access to this board');
    }

    return await this.boardCardMemberQueryRepository.findAllForASpecificBoard(board.id);
  }
}
