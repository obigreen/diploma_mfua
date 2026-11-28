import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BoardCardSubscriber } from '../../domain/board-card-subscriber';
import { BoardCardSubscriberViewDto } from '../../api/view-dto/board-card-subscriber.view-dto';
import { NotFoundDomainException } from '../../../../exeptions/domain-exceptions';

export class BoardCardSubscriberQueryRepository {
  constructor(
    @InjectRepository(BoardCardSubscriber)
    private readonly repository: Repository<BoardCardSubscriber>
  ) {}

  async findById(boardCardId: number, userId: number): Promise<BoardCardSubscriberViewDto> {
    const boardCardSubscriber: BoardCardSubscriber | null = await this.repository
      .createQueryBuilder('board_card_subscriber')
      .leftJoinAndSelect('board_card_subscriber.board_card', 'board_card')
      .leftJoinAndSelect('board_card_subscriber.user', 'user')
      .where('board_card_subscriber.board_card_id = :boardCardId', { boardCardId })
      .andWhere('board_card_subscriber.user_id = :userId', { userId })
      .andWhere('board_card_subscriber.deleted_at IS null')
      .getOne();

    if (!boardCardSubscriber) {
      throw new NotFoundDomainException('Board card subscriber is not found');
    }

    return BoardCardSubscriberViewDto.mapToView(boardCardSubscriber);
  }

  async findAllForASpecificCard(boardCardId: number): Promise<BoardCardSubscriberViewDto[]> {
    const boardCardMembers: BoardCardSubscriber[] = await this.repository
      .createQueryBuilder('board_card_subscriber')
      .leftJoinAndSelect('board_card_subscriber.board_card', 'board_card')
      .leftJoinAndSelect('board_card_subscriber.user', 'user')
      .where('board_card_subscriber.board_card_id = :boardCardId', { boardCardId })
      .andWhere('board_card_subscriber.deleted_at IS null')
      .getMany();

    return boardCardMembers.map(BoardCardSubscriberViewDto.mapToView);
  }
}
