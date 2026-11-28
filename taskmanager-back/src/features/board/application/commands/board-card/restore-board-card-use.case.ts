import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BoardCard } from '../../../domain/board-card';
import { BoardCardRepository } from '../../../infrastructure/board-card.repository';
import { BoardMemberService } from '../../board-member.service';
import { BoardActionService } from '../../board-action.service';
import { BoardActionType } from '../../../domain/board-action';

export class RestoreBoardCardCommand {
  constructor(
    public readonly boardCardId: number,
    public readonly userId: number
  ) {}
}

/**
 * Обработчик команды 'RestoreBoardCardCommand', который восстанавливает ранее удалённую (заархивированную) карточку.
 */
@CommandHandler(RestoreBoardCardCommand)
export class RestoreBoardCardUseCase implements ICommandHandler<RestoreBoardCardCommand, number> {
  constructor(
    private readonly boardMemberService: BoardMemberService,
    private readonly boardCardRepository: BoardCardRepository,
    private readonly boardActionService: BoardActionService
  ) {}

  /**
   * Выполняет обработку команды 'RestoreBoardCardCommand' и восстанавливает карточку на доске.
   *
   * @param command - Команда 'RestoreBoardCardCommand', содержащая идентификаторы карточки и пользователя.
   *
   * @returns Промис, который разрешается идентификатором восстановленной карточки.
   * @throws {NotFoundDomainException} Если карточка не найдена в архиве.
   * @throws {ForbiddenDomainException} Если пользователь не является участником доски, на которой находится карточка.
   */
  async execute(command: RestoreBoardCardCommand): Promise<number> {
    const { boardCardId, userId } = command;

    // Проверяем, существует ли карточка и является ли пользователь участником доски, на которой находится карточка
    const { boardCard, user } = await this.boardMemberService.validateBoardMemberAccess(boardCardId, userId, true);

    // Если существует и пользователь имеет доступ к карточке, то возвращаем ее на доску
    boardCard.deleted_at = null;
    const restoredBoardCard: BoardCard = (await this.boardCardRepository.save(boardCard)) as BoardCard;

    // Логируем действие, указывающее, что карточка была возвращена на доску из архива
    await this.boardActionService.createAction(
      boardCard.board_column.board,
      user,
      BoardActionType.RESTORE_CARD,
      boardCard
    );
    return restoredBoardCard.id;
  }
}
