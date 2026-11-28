import { BoardActionRepository } from '../infrastructure/board-action.repository';
import { Injectable } from '@nestjs/common';
import { BoardAction, BoardActionType } from '../domain/board-action';
import { Board } from '../domain/board';
import { User } from '../../user-account/domain/user';
import { BoardCard } from '../domain/board-card';

/**
 * Сервис для управления действиями, связанными с доской.
 */
@Injectable()
export class BoardActionService {
  constructor(private readonly boardActionRepository: BoardActionRepository) {}

  /**
   * Создаёт действие, связанное с доской.
   *
   * @param board - Доска, к которой относится действие.
   * @param user - Пользователь, совершивший действие.
   * @param actionType - actionType, содержащий данные о типе действия.
   * @param boardCard - (Опциальнально) Карточка, к которой относится действие.
   * @returns Промис, который разрешается после успешного сохранения действия.
   */
  async createAction(
    board: Board,
    user: User,
    actionType: BoardActionType,
    boardCard: BoardCard = null,
    targetUser: User = null,
    payload: any = null
  ): Promise<void> {
    const boardAction: BoardAction = new BoardAction();
    boardAction.board = board;
    boardAction.user = user;
    boardAction.targetUser = targetUser ?? null;
    boardAction.board_card = boardCard ?? null;
    boardAction.action_type = actionType;
    boardAction.details = this.generateActionDetails(actionType, payload);

    await this.boardActionRepository.save(boardAction);
  }

  /**
   * Генерирует кастомное описание действия в зависимости от его типа.
   *
   * @param actionType - Тип действия.
   *
   * @returns Описание действия в виде строки.
   */
  private generateActionDetails(actionType: BoardActionType, payload?: any): string {
    switch (actionType) {
      case BoardActionType.CREATE_CARD:
        return 'создал(а) карточку';

      case BoardActionType.UPDATE_CARD_TITLE:
        return `переименовал(а) карточку: "${payload?.old}" ⟶ "${payload?.new}"`;

      case BoardActionType.UPDATE_CARD_DESCRIPTION:
        return `обновил(а) описание карточки`;

      case BoardActionType.UPDATE_CARD_DUE_DATE:
        return `изменил(а) срок: ${this.formatDate(payload?.old)} ⟶ ${this.formatDate(payload?.new)}`;

      case BoardActionType.UPDATE_CARD_PRIORITY:
        return `изменил(а) приоритет: ${this.formatPriority(payload?.old)} ⟶ ${this.formatPriority(payload?.new)}`;

      case BoardActionType.MOVE_CARD_TO_COLUMN:
        return `переместил(а) карточку: ${payload?.oldColumn} ⟶ ${payload?.newColumn}`;

      case BoardActionType.ARCHIVE_CARD:
        return 'архивировал(а) карточку';

      case BoardActionType.RESTORE_CARD:
        return 'восстановил(а) карточку';

      case BoardActionType.DELETE_CARD:
        return 'удалил(а) карточку';

      case BoardActionType.ATTACH_USER_TO_CARD:
        return 'добавил(а) пользователя в карточку:';

      case BoardActionType.REMOVE_USER_FROM_CARD:
        return 'удалил(а) пользователя из карточки:';

      case BoardActionType.SELF_ATTACH_TO_CARD:
        return 'присоединился(ась) к карточке';

      case BoardActionType.SELF_REMOVE_FROM_CARD:
        return 'открепился(ась) от карточки';

      default:
        return `совершил(а) действие: ${actionType}`;
    }
  }

  private formatPriority(value: string | null): string {
    switch (value) {
      case 'low':
        return 'низкий';
      case 'medium':
        return 'средний';
      case 'high':
        return 'высокий';
      case null:
      default:
        return 'нет приоритета';
    }
  }

  private formatDate(dateStr: string): string {
    if (!dateStr) return 'без даты';
    const date = new Date(dateStr);
    return `${date.getDate().toString().padStart(2, '0')}.${(date.getMonth() + 1)
      .toString()
      .padStart(2, '0')}.${date.getFullYear()}`;
  }
}
