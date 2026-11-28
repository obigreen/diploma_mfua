import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { User } from '../../../../user-account/domain/user';
import { UserRepository } from '../../../../user-account/infrastructure/user.repository';
import { NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';
import { BoardCardRepository } from '../../../infrastructure/board-card.repository';
import { BoardCard } from '../../../domain/board-card';
import { BoardCardSubscriberRepository } from '../../../infrastructure/board-card-subscriber.repository';
import { BoardCardSubscriber } from '../../../domain/board-card-subscriber';

export class DeleteBoardCardSubscriberCommand {
  constructor(
    public readonly boardCardId: number,
    public readonly userId: number
  ) {}
}

@CommandHandler(DeleteBoardCardSubscriberCommand)
export class DeleteBoardCardSubscriberUseCase implements ICommandHandler<DeleteBoardCardSubscriberCommand, void> {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly boardCardRepository: BoardCardRepository,
    private readonly boardCardSubscriberRepository: BoardCardSubscriberRepository
  ) {}

  async execute(command: DeleteBoardCardSubscriberCommand): Promise<void> {
    const { boardCardId, userId } = command;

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

    // Проверяем, является ли уже пользователь участников карточки
    const doesExistBoardCardSubscriber: BoardCardSubscriber | null =
      await this.boardCardSubscriberRepository.findByCardIdAndUserId(boardCardId, userId);
    if (!doesExistBoardCardSubscriber) {
      throw new NotFoundDomainException('This user is not a Subscriber if this card');
    }

    // Удаляем запись с пользователем и карточкой
    await this.boardCardSubscriberRepository.delete(boardCardId, userId);
  }
}
