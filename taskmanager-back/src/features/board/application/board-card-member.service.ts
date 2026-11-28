import { Injectable } from '@nestjs/common';
import { User } from '../../user-account/domain/user';
import {
  ConflictDomainException,
  ForbiddenDomainException,
  NotFoundDomainException
} from '../../../exeptions/domain-exceptions';
import { BoardCardMemberRepository } from '../infrastructure/board-card-member.repository';
import { RoleType } from '../../user-account/domain/role';
import { BoardCardMember } from '../domain/board-card-member';
import { BoardCard } from '../domain/board-card';

/**
 * Сервис для управления участниками карточки.
 */
@Injectable()
export class BoardCardMemberService {
  constructor(
    private readonly boardCardMemberRepository: BoardCardMemberRepository
  ) {}

  /**
   * Проверяет, является ли пользователь участником указанной карточки.
   *
   * @param boardCardId - Идентификатор карточки.
   * @param userId - Идентификатор пользователя.
   *
   * @returns Промис, который разрешается `true`, если пользователь уже является участником карточки, иначе `false`.
   */
  async isBoardCardMember(boardCardId: number, userId: number): Promise<BoardCardMember> {
    const boardCardMember: BoardCardMember = await this.boardCardMemberRepository.findByCardIdAndUserId(
      boardCardId,
      userId
    );
    if (boardCardMember) {
      throw new ConflictDomainException("This user is already this card's member");
    }

    return boardCardMember;
  }

  async doesExist(boardCardId: number, userId: number): Promise<BoardCardMember> {
    const boardCardMember: BoardCardMember = await this.boardCardMemberRepository.findByCardIdAndUserId(
      boardCardId,
      userId
    );
    if (!boardCardMember) {
      throw new NotFoundDomainException('This user is not a member of this board card');
    }

    return boardCardMember;
  }

  /**
   * Добавляет пользователя в участники указанной доски.
   *
   * @param boardCard - Карточка, к которой присоединяется участник.
   * @param user - Пользователь, который становится участником.
   *
   * @returns Промис, который разрешается объектом 'BoardCardMember', если участник успешно добавлен.
   */
  async createBoardCardMember(boardCard: BoardCard, user: User): Promise<BoardCardMember> {
    const boardCardMember: BoardCardMember = new BoardCardMember();
    boardCardMember.board_card = boardCard;
    boardCardMember.user = user;
    boardCardMember.joined_at = new Date();

    return await this.boardCardMemberRepository.save(boardCardMember);
  }

  public async validateBoardCardMembership(
    boardCardId: number,
    user: User,
    fromArchive: boolean = false
  ): Promise<void> {
    if (user.role.name !== RoleType.SUPER_ADMIN) {
      const isBoardMember: boolean = await this.boardCardMemberRepository.isBoardCardMember(
        boardCardId,
        user.id,
        fromArchive
      );
      if (!isBoardMember && user.role.name !== RoleType.SUPER_ADMIN) {
        throw new ForbiddenDomainException('Only board members or SUPER_ADMIN can remove users from this board card');
      }
    }
  }
}
