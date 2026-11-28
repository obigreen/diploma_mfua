import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { BoardCardMember } from '../domain/board-card-member';

/**
 * Репозиторий для управления участниками карточек на доске.
 */
export class BoardCardMemberRepository {
  constructor(
    @InjectRepository(BoardCardMember)
    private readonly repository: Repository<BoardCardMember>
  ) {}

  /**
   * Ищет участника карточки по идентификатору карточки и идентификатору пользователя.
   *
   * @param boardCardId - Идентификатор карточки.
   * @param userId - Идентификатор пользователя.
   *
   * @returns Промис, который разрешается объектом 'BoardCardMember', если участник найден, или 'null', если участник отсутствует.
   */
  async findByCardIdAndUserId(boardCardId: number, userId: number): Promise<BoardCardMember | null> {
    return await this.repository
      .createQueryBuilder('board_card_member')
      .where('board_card_member.board_card_id = :boardCardId', { boardCardId })
      .andWhere('board_card_member.user_id = :userId', { userId })
      .getOne();
  }

  /**
   * Проверяет, является ли пользователь участником указанной карточки.
   *
   * @param boardCardId - Идентификатор карточки.
   * @param userId - Идентификатор пользователя.
   * @param fromArchive - Флаг, указывающий, следует ли искать участника среди архивных записей (по умолчанию 'false').
   *
   * @returns Промис, который разрешается 'true', если пользователь является участником карточки, или 'false', если не является.
   */

  async isBoardCardMember(boardCardId: number, userId: number, fromArchive: boolean = false): Promise<boolean> {
    const query: SelectQueryBuilder<BoardCardMember> = this.repository
      .createQueryBuilder('board_card_member')
      .where('board_card_member.board_card_id = :boardCardId', { boardCardId })
      .andWhere('board_card_member.user_id = :userId', { userId });

    if (fromArchive) {
      query.withDeleted().andWhere('board_card_member.deleted_at IS NOT NULL');
    }

    return !!(await query.getOne());
  }

  /**
   * Сохраняет нового или обновленного участника карточки в базе данных.
   *
   * @param boardCardMember - Объект 'BoardCardMember' для сохранения.
   *
   * @returns Промис, который разрешается объектом 'BoardCardMember' с обновленными данными.
   */
  async save(boardCardMember: BoardCardMember): Promise<BoardCardMember> {
    return await this.repository.save(boardCardMember);
  }

  /**
   * Мягко удаляет участника карточки, устанавливая 'deleted_at'.
   *
   * @param boardCardMemberId - Идентификатор участника карточки, который нужно удалить.
   *
   * @returns Промис, который разрешается после успешного обновления записи.
   */
  async softDelete(boardCardMemberId: number): Promise<void> {
    await this.repository
      .createQueryBuilder('board_card_member')
      .update()
      .set({ deleted_at: new Date() })
      .where('board_card_member.id = :boardCardMemberId', { boardCardMemberId })
      .execute();
  }
}
