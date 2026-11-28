import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { User } from '../../../../user-account/domain/user';
import { UserRepository } from '../../../../user-account/infrastructure/user.repository';
import { NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';
import { BoardCardRepository } from '../../../infrastructure/board-card.repository';
import { BoardCard } from '../../../domain/board-card';
import { CreateBoardCardSubscriberDto } from '../../../api/input-dto/board-card-subscriber/create-board-card-subscriber.dto';
import { BoardCardSubscriberRepository } from '../../../infrastructure/board-card-subscriber.repository';
import { BoardCardSubscriber } from '../../../domain/board-card-subscriber';

export class CreateBoardCardSubscriberCommand {
  constructor(
    public readonly dto: CreateBoardCardSubscriberDto,
  ) {}
}

@CommandHandler(CreateBoardCardSubscriberCommand)
export class CreateBoardCardSubscriberUseCase implements ICommandHandler<CreateBoardCardSubscriberCommand, number> {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly boardCardRepository: BoardCardRepository,
    private readonly boardCardSubscriberRepository: BoardCardSubscriberRepository
  ) {}

  async execute(command: CreateBoardCardSubscriberCommand): Promise<number> {
    const { boardCardId, userId } = command.dto;

    // Проверяем, существует ли карточка
    const boardCard: BoardCard | null = await this.boardCardRepository.findById(boardCardId);
    if (!boardCard) {
      throw new NotFoundDomainException('Board card not found');
    }

    // Проверяем, существует ли пользователь
    const user: User | null = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundDomainException('User not found');
    }

    // Проверяем, существует является ли уже пользователь подписчиком текущей карточки
    const doesExistBoardCardSubscriber: BoardCardSubscriber | null =
      await this.boardCardSubscriberRepository.findByCardIdAndUserId(boardCardId, userId);
    if (doesExistBoardCardSubscriber) {
      throw new NotFoundDomainException("This user is already this card's subscriber");
    }

    // Создаем участника карточки
    const boardCardSubscriber: BoardCardSubscriber = new BoardCardSubscriber();
    boardCardSubscriber.board_card = boardCard;
    boardCardSubscriber.user = user;
    boardCardSubscriber.subscribe_at = new Date();

    // Создаем новую карточку и возвращаем ее id
    const newBoardCardSubscriber: BoardCardSubscriber =
      await this.boardCardSubscriberRepository.create(boardCardSubscriber);
    return newBoardCardSubscriber.board_card.id;
  }
}
