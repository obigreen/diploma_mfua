import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { BoardMember } from '../domain/board-member';
import { Board } from '../domain/board';

/**
 * Репозиторий для управления данными участников доски.
 */
export class BoardMemberRepository {
  constructor(
    @InjectRepository(BoardMember)
    private readonly repository: Repository<BoardMember>
  ) {}

  // Создает запись для нового участника
  async create(boardMember: BoardMember): Promise<BoardMember> {
    return await this.repository.save(boardMember);
  }

  async findByBoardIdAndUserId(boardId: number, userId: number): Promise<BoardMember | null> {
    return await this.repository
      .createQueryBuilder('board_member')
      .leftJoinAndSelect('board_member.board', 'board')
      .leftJoinAndSelect('board_member.user', 'user')
      .where('board_member.board_id = :boardId', { boardId })
      .andWhere('board_member.user_id = :userId', { userId })
      .getOne();
  }

  async deleteByBoardIdAndUserId(boardId: number, userId: number): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .delete()
      .from('board_member')
      .where('board_member.board_id = :boardId', { boardId })
      .andWhere('board_member.user_id = :userId', { userId })
      .execute();
  }

  async deleteAllMembersExceptCreator(boardId: number, creatorId: number): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .delete()
      .from('board_member')
      .where('board_member.board_id = :boardId', { boardId })
      .andWhere('board_member.user_id != :creatorId', { creatorId })
      .execute();
  }

  /**
   * Проверяет, является ли пользователь участником указанной доски.
   *
   * @param boardId - Идентификатор доски.
   * @param userId - Идентификатор пользователя.
   * @param fromArchive - Флаг, указывающий, следует ли искать участника среди архивных записей (по умолчанию 'false').
   *
   * @returns Промис, который разрешается 'true', если пользователь является участником доски, или 'false', если нет.
   */
  async isBoardMember(boardId: number, userId: number, fromArchive: boolean = false): Promise<boolean> {
    const query: SelectQueryBuilder<BoardMember> = this.repository
      .createQueryBuilder('board_member')
      .where('board_member.board.id = :boardId', { boardId })
      .andWhere('board_member.user.id = :userId', { userId });

    if (fromArchive) {
      query.withDeleted().andWhere('board_member.deleted_at IS NOT NULL');
    }

    return !!(await query.getOne());
  }
}
