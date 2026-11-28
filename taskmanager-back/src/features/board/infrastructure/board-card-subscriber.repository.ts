import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BoardCardSubscriber } from '../domain/board-card-subscriber';

export class BoardCardSubscriberRepository {
  constructor(
    @InjectRepository(BoardCardSubscriber)
    private readonly repository: Repository<BoardCardSubscriber>
  ) {}

  // Находим запись по id
  // async findById(id: number): Promise<BoardCardMember | null> {
  //   return await this.repository
  //     .createQueryBuilder('board_card_member')
  //     .leftJoinAndSelect('board_card_member.user', 'user')
  //     .where('board_card_member.id = :id', { id })
  //     .getOne();
  // }

  // Находим запись по id карточки и по id пользователя
  async findByCardIdAndUserId(cardId: number, userId: number): Promise<BoardCardSubscriber | null> {
    return await this.repository
      .createQueryBuilder('board_card_subscriber')
      .where('board_card_subscriber.board_card_id = :cardId', { cardId })
      .andWhere('board_card_subscriber.user_id = :userId', { userId })
      .getOne();
  }

  // Создает запись для нового участника карточки
  async create(boardCardSubscriber: BoardCardSubscriber): Promise<BoardCardSubscriber> {
    const newBoardCardSubscriber: BoardCardSubscriber = await this.repository.create(boardCardSubscriber);
    return await this.repository.save(newBoardCardSubscriber);
  }

  // Отписываем подписчика от изменений карточки
  async delete(boardCardId: number, userId: number): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .update('board_card_subscriber')
      .set({ deleted_at: new Date() }) // Архивируем, записав текущую дату
      .where('board_card_id = :boardCardId AND user_id = :userId', { boardCardId, userId })
      .execute();
  }
}
