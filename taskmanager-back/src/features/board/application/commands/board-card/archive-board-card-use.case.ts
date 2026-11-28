import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BoardCard } from '../../../domain/board-card';
import { BoardCardRepository } from '../../../infrastructure/board-card.repository';
import { BoardMemberService } from '../../board-member.service';
import { BoardActionService } from '../../board-action.service';
import { BoardActionType } from '../../../domain/board-action';

export class ArchiveBoardCardCommand {
  constructor(
    public readonly boardCardId: number,
    public readonly userId: number
  ) {}
}

/**
 * Обработчик команды 'ArchiveBoardCardCommand', который архивирует указанную карточку на доске.
 */
@CommandHandler(ArchiveBoardCardCommand)
export class ArchiveBoardCardUseCase implements ICommandHandler<ArchiveBoardCardCommand, number> {
  constructor(
    private readonly boardMemberService: BoardMemberService,
    private readonly boardCardRepository: BoardCardRepository,
    private readonly boardActionService: BoardActionService
  ) {}

  /**
   * Выполняет обработку команды 'ArchiveBoardCardCommand' и архивирует карточку.
   *
   * @param command - Команда 'ArchiveBoardCardCommand', содержащая идентификаторы карточки и пользователя.
   * @returns Промис, который разрешается идентификатором архивированной карточки.
   *
   * @throws {NotFoundDomainException} Если карточка не найдена.
   * @throws {ForbiddenDomainException} Если пользователь не является участником доски, к которой относится карточка.
   */
  async execute(command: ArchiveBoardCardCommand): Promise<number> {
    const { boardCardId, userId } = command;

    // Проверяем, существует ли карточка и является ли пользователь участником доски, на которой находится карточка
    const { boardCard, user } = await this.boardMemberService.validateBoardMemberAccess(boardCardId, userId);

    // Если существует и пользователь имеет к ней доступ, то архивируем карточку
    boardCard.deleted_at = new Date();
    const archivedBoardCard: BoardCard = (await this.boardCardRepository.deleteOrArchive(
      boardCard.id,
      boardCard,
      true
    )) as BoardCard;

    // Логируем действие, указывающее, что карточка на доске была архивирована
    await this.boardActionService.createAction(
      boardCard.board_column.board,
      user,
      BoardActionType.ARCHIVE_CARD,
      boardCard
    );
    return archivedBoardCard.id;
  }
}
