import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ForbiddenDomainException, NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';
import { BoardCardCommentQueryRepository } from '../../../infrastructure/query/board-card-comment.query-repository';
import { BoardCardCommentViewDto } from '../../../api/view-dto/board-card-comment.view-dto';
import { User } from '../../../../user-account/domain/user';
import { RoleType } from '../../../../user-account/domain/role';
import { UserRepository } from '../../../../user-account/infrastructure/user.repository';
import { BoardMemberRepository } from '../../../infrastructure/board-member.repository';
import { Board } from '../../../domain/board';
import { BoardRepository } from '../../../infrastructure/board.repository';

export class GetAllBoardCardCommentsQuery {
  constructor(
    public readonly boardId: number,
    public readonly authUserId: number
  ) {}
}

@QueryHandler(GetAllBoardCardCommentsQuery)
export class GetAllBoardCardCommentsUseCase
  implements IQueryHandler<GetAllBoardCardCommentsQuery, BoardCardCommentViewDto[]>
{
  constructor(
    private readonly boardRepository: BoardRepository,
    private readonly userRepository: UserRepository,
    private readonly boardMemberRepository: BoardMemberRepository,
    private readonly boardCardCommentQueryRepository: BoardCardCommentQueryRepository
  ) {}

  async execute(query: GetAllBoardCardCommentsQuery): Promise<BoardCardCommentViewDto[]> {
    const { boardId, authUserId } = query;

    // Проверяем, существует ли карточка
    const board: Board | null = await this.boardRepository.findById(boardId);
    if (!board) {
      throw new NotFoundDomainException('Board card not found');
    }

    // Проверяем, существует ли пользователь
    const authUser: User | null = await this.userRepository.findById(authUserId);
    if (!authUser) {
      throw new NotFoundDomainException('Authenticated user not found');
    }

    // Проверяем, имеет ли запрашивающий пользователь (authUserId) доступ к просмотру комментариев
    const isBoardMember: boolean = !!(await this.boardMemberRepository.findByBoardIdAndUserId(board.id, authUserId));
    if (!isBoardMember && authUser.role.name !== RoleType.SUPER_ADMIN) {
      throw new ForbiddenDomainException(
        'Only board members or a SUPER_ADMIN have permission to view comments for this board card'
      );
    }

    return await this.boardCardCommentQueryRepository.findAllForASpecificCard(board.id);
  }
}
