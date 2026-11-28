import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BoardCardComment } from '../domain/board-card-comment';

export class BoardCardCommentRepository {
  constructor(
    @InjectRepository(BoardCardComment)
    private readonly repository: Repository<BoardCardComment>
  ) {}

  // Находим запись по id
  async findById(id: number): Promise<BoardCardComment | null> {
    return await this.repository
      .createQueryBuilder('board_card_comment')
      .leftJoinAndSelect('board_card_comment.user', 'user')
      .where('board_card_comment.id = :id', { id })
      .getOne();
  }

  // Создает запись для нового участника карточки
  async create(boardCardComment: BoardCardComment): Promise<BoardCardComment> {
    const newBoardCardComment: BoardCardComment = await this.repository.create(boardCardComment);
    return await this.repository.save(newBoardCardComment);
  }

  // Обновляем комментарий
  async update(id: number, text: string): Promise<void> {
    await this.repository
      .createQueryBuilder('board_card_comment')
      .update(BoardCardComment)
      .set({ text })
      .where('id = :id', { id })
      .execute();
  }

  // Удаляем комментарий навсегда
  async delete(id: number): Promise<void> {
    await this.repository.delete(id);
  }
}
