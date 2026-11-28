import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BoardCardRepository } from '../../../infrastructure/board-card.repository';
import { BoardCard } from '../../../domain/board-card';
import { User } from '../../../../user-account/domain/user';
import { RoleType } from '../../../../user-account/domain/role';
import { BoardCardService } from '../../board-card.service';
import { UserService } from '../../../../user-account/application/user.service';
import { BoardActionService } from '../../board-action.service';

export class DeleteBoardCardCommand {
  constructor(
    public readonly boardCardId: number,
    public readonly userId: number
  ) {}
}

/**
 * Обработчик команды 'DeleteBoardCardCommand', который удаляет указанную карточку с доски.
 */
@CommandHandler(DeleteBoardCardCommand)
export class DeleteBoardCardUseCase implements ICommandHandler<DeleteBoardCardCommand, void> {
  constructor(
    private readonly userService: UserService,
    private readonly boardCardService: BoardCardService,
    private readonly boardCardRepository: BoardCardRepository,
  ) {}

  /**
   * Выполняет обработку команды 'DeleteBoardCardCommand' и удаляет карточку.
   *
   * @param command - Команда 'DeleteBoardCardCommand', содержащая идентификаторы карточки и пользователя.
   * @returns Промис, который разрешается 'void' после успешного удаления карточки.
   *
   * @throws {NotFoundDomainException} Если карточка не найдена в архиве.
   * @throws {NotFoundDomainException} Если пользователь не найден.
   * @throws {ForbiddenDomainException} Если у пользователя нет прав на удаление карточки.
   */
  async execute(command: DeleteBoardCardCommand): Promise<void> {
    const { boardCardId, userId } = command;

    // Проверяем, существует ли карточка в архиве
    const boardCard: BoardCard = await this.boardCardService.doesExist(boardCardId, true);

    // Проверяем, существует ли пользователь
    const user: User | null = await this.userService.doesExist(userId);

    // Проверяем права доступа: SUPER_ADMIN или создатель карточки может удалить ее сразу
    if (user.role.name !== RoleType.SUPER_ADMIN && boardCard.user.id !== user.id) {
      await this.boardCardService.validateBoardCardAccess(boardCard.id, user.id);
    }

    // Удаляем карточку
    await this.boardCardRepository.deleteOrArchive(boardCard.id, boardCard);
  }
}
