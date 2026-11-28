import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BoardRepository } from '../../../infrastructure/board.repository';
import { Board } from '../../../domain/board';
import {
  BadRequestDomainException,
  ForbiddenDomainException,
  NotFoundDomainException
} from '../../../../../exeptions/domain-exceptions';
import { User } from '../../../../user-account/domain/user';
import { UserRepository } from '../../../../user-account/infrastructure/user.repository';
import { BoardService } from '../../board.service';
import { BoardMemberRepository } from '../../../infrastructure/board-member.repository';
import { RoleType } from '../../../../user-account/domain/role';
import { UserType } from '../../../../user-account/interfaces/custom-request.interface';
import { BoardMember } from '../../../domain/board-member';

export class DeleteBoardMemberCommand {
  constructor(
    public readonly boardId: number,
    public readonly userId: number,
    public readonly requestingUser: UserType
  ) {}
}

@CommandHandler(DeleteBoardMemberCommand)
export class DeleteBoardMemberUseCase implements ICommandHandler<DeleteBoardMemberCommand, void> {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly boardRepository: BoardRepository,
    private readonly boardMemberRepository: BoardMemberRepository
  ) {}

  async execute(command: DeleteBoardMemberCommand): Promise<void> {
    const { boardId, userId, requestingUser } = command;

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

    // Проверяем, что пользователь является участником доски
    const boardMember: BoardMember | null = await this.boardMemberRepository.findByBoardIdAndUserId(boardId, userId);
    if (!boardMember) {
      throw new BadRequestDomainException('User is not a member of this board');
    }

    // Если роль SUPER_ADMIN — пользователь может удалить любого участника доски
    if (requestingUser.role === RoleType.SUPER_ADMIN) {
      await this.boardMemberRepository.deleteByBoardIdAndUserId(boardId, userId);
      return;
    }

    // Если обычный пользователь — он может удалить только себя
    if (requestingUser.role === RoleType.USER) {
      if (requestingUser.userId !== userId) {
        throw new ForbiddenDomainException('You can only remove yourself from the board');
      }
      await this.boardMemberRepository.deleteByBoardIdAndUserId(boardId, userId);
      return;
    }

    // Если роль ADMIN — он может удалить любого участника доски, кроме ее создателя
    if (requestingUser.role === RoleType.ADMIN) {
      if (board.user.id === userId) {
        throw new ForbiddenDomainException('Board creator cannot be removed');
      }
      await this.boardMemberRepository.deleteByBoardIdAndUserId(boardId, userId);
      return;
    }

    // Если не сработало ни одно из условий — значит удаление невозможно
    throw new ForbiddenDomainException('You do not have permission to remove this user');
  }
}
