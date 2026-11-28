import { Injectable } from '@nestjs/common';
import { BoardService } from './board.service';
import { UserService } from '../../user-account/application/user.service';
import { BoardMemberRepository } from '../infrastructure/board-member.repository';
import { User } from '../../user-account/domain/user';
import { BoardCard } from '../domain/board-card';
import { BoardCardService } from './board-card.service';
import { RoleType } from '../../user-account/domain/role';
import { ForbiddenDomainException } from '../../../exeptions/domain-exceptions';
import { BoardMember } from '../domain/board-member';
import { Board } from '../domain/board';

/**
 * Сервис для управления участниками доски.
 */
@Injectable()
export class BoardMemberService {
  constructor(
    private readonly boardService: BoardService,
    private readonly boardCardService: BoardCardService,
    private readonly userService: UserService,
    private readonly boardMemberRepository: BoardMemberRepository
  ) {}

  /**
   * Проверяет, имеет ли пользователь доступ к карточке на доске.
   *
   * @param boardCardId - Идентификатор карточки, к которой проверяется доступ.
   * @param userId - Идентификатор пользователя.
   * @param fromArchive - Флаг, указывающий, следует ли искать карточку в архиве (по умолчанию 'false').
   *
   * @returns Промис, содержащий объект пользователя ('user') и карточку ('boardCard'), если доступ разрешен.
   * @throws {NotFoundDomainException} Если карточка или пользователь не найдены.
   * @throws {ForbiddenDomainException} Если пользователь не является участником доски.
   */
  async validateBoardMemberAccess(
    boardCardId: number,
    userId: number,
    fromArchive: boolean = false
  ): Promise<{ user: User; boardCard: BoardCard }> {
    const boardCard: BoardCard = await this.boardCardService.doesExist(boardCardId, fromArchive);
    const user: User = await this.userService.doesExist(userId);

    // Проверяем, является ли пользователь участником доски, на которой находится карточка
    await this.validateBoardMembership(boardCard.board_column.board.id, user);

    return { user, boardCard };
  }

  /**
   * Проверяет, является ли пользователь участником указанной доски.
   * Если пользователь не является супер-администратором и не является участников доски, выбрасывает исключение.
   *
   * @param boardId - Идентификатор доски.
   * @param user - Объект пользователя, доступ которого проверяется.
   * @param fromArchive - Флаг, указывающий, следует ли искать участника среди архивных записей (по умолчанию 'false').
   * @throws {ForbiddenDomainException} Если пользователь не является супер-администратором и не состоит в доске.
   */
  public async validateBoardMembership(boardId: number, user: User, fromArchive: boolean = false): Promise<void> {
    if (user.role.name !== RoleType.SUPER_ADMIN) {
      const hasAccess: boolean = await this.boardMemberRepository.isBoardMember(boardId, user.id, fromArchive);
      if (!hasAccess) {
        throw new ForbiddenDomainException('Only the board member can perform this action.');
      }
    }
  }

  /**
   * Создаёт нового участника доски.
   *
   * Используется для добавления пользователя как участника указанной доски, например, после её создания.
   * Устанавливает пользователя, доску и текущую дату присоединения (joined_at).
   *
   * @param user - Пользователь, которого нужно добавить
   * @param board - Доска, в которую добавляется участник
   * @returns Promise<BoardMember> - Новый участник доски
   */
  public async createBoardMember(user: User, board: Board) {
    const newBoardMember: BoardMember = new BoardMember();
    newBoardMember.user = user;
    newBoardMember.board = board;
    newBoardMember.joined_at = new Date();

    return await this.boardMemberRepository.create(newBoardMember);
  }
}
