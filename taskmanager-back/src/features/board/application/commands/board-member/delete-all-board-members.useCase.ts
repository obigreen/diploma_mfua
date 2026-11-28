import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BoardRepository } from '../../../infrastructure/board.repository';
import { Board } from '../../../domain/board';
import { ForbiddenDomainException, NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';
import { BoardMemberRepository } from '../../../infrastructure/board-member.repository';
import { UserType } from '../../../../user-account/interfaces/custom-request.interface';
import { RoleType } from '../../../../user-account/domain/role';

export class DeleteAllBoardMembersCommand {
  constructor(
    public readonly boardId: number,
    public readonly requestingUser: UserType
  ) {}
}

@CommandHandler(DeleteAllBoardMembersCommand)
export class DeleteAllBoardMembersUseCase implements ICommandHandler<DeleteAllBoardMembersCommand, void> {
  constructor(
    private readonly boardRepository: BoardRepository,
    private readonly boardMemberRepository: BoardMemberRepository
  ) {}

  async execute(command: DeleteAllBoardMembersCommand): Promise<void> {
    const { boardId, requestingUser } = command;

    // Проверяем, существует ли доска
    const board: Board | null = await this.boardRepository.findById(boardId);
    if (!board) {
      throw new NotFoundDomainException('Board not found');
    }

    // Если роль SUPER_ADMIN — пользователь может удалить всех участников доски, кроме ее владельца
    if (requestingUser.role === RoleType.SUPER_ADMIN) {
      await this.boardMemberRepository.deleteAllMembersExceptCreator(boardId, board.user.id);
      return;
    }

    // Если роль ADMIN и пользователь владелец доски — он может удалить всех участников доски, кроме себя
    if (requestingUser.role === RoleType.ADMIN) {
      if (board.user.id === requestingUser.userId) {
        await this.boardMemberRepository.deleteAllMembersExceptCreator(boardId, board.user.id);
        return;
      } else {
        throw new ForbiddenDomainException('Only the board owner can remove all members');
      }
    }

    throw new ForbiddenDomainException('You do not have permission to remove all members');
  }
}
