import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { User } from '../../../../user-account/domain/user';
import { BoardCard } from '../../../domain/board-card';
import { UpdateBoardCardDto } from '../../../api/input-dto/board-card/update-board-card.dto';
import { RoleType } from '../../../../user-account/domain/role';
import { BoardRepository } from '../../../infrastructure/board.repository';
import { BoardCardService } from '../../board-card.service';
import { UserService } from '../../../../user-account/application/user.service';
import { BoardMemberService } from '../../board-member.service';
import { BoardActionService } from '../../board-action.service';
import { BoardActionType } from '../../../domain/board-action';
import { BoardColumnService } from '../../board-column.service';

export class UpdateBoardCardCommand {
  constructor(
    public readonly boardCardId: number,
    public readonly dto: UpdateBoardCardDto,
    public readonly userId: number
  ) {}
}

@CommandHandler(UpdateBoardCardCommand)
export class UpdateBoardCardUseCase implements ICommandHandler<UpdateBoardCardCommand, void> {
  constructor(
    private readonly userService: UserService,
    private readonly boardCardService: BoardCardService,
    private readonly boardColumnService: BoardColumnService,
    private readonly boardMemberService: BoardMemberService,
    private readonly boardActionService: BoardActionService
  ) {}

  async execute(command: UpdateBoardCardCommand): Promise<void> {
    const { boardCardId, dto, userId } = command;

    // Проверяем, существует ли карточка
    const boardCard: BoardCard = await this.boardCardService.doesExist(boardCardId);

    // Проверяем, существует ли пользователь
    const user: User = await this.userService.doesExist(userId);

    // Если пользователь не SUPER_ADMIN и не владелец доски, то проверяем является ли он участником доски
    if (user.role.name !== RoleType.SUPER_ADMIN && boardCard.board_column.board.user.id !== user.id) {
      await this.boardMemberService.validateBoardMembership(boardCard.board_column.board.id, user);
    }

    // Логируем каждое изменение отдельно
    if (dto.title && dto.title !== boardCard.title) {
      await this.boardActionService.createAction(
        boardCard.board_column.board,
        user,
        BoardActionType.UPDATE_CARD_TITLE,
        boardCard,
        null,
        {
          old: boardCard.title,
          new: dto.title
        }
      );
    }

    if (dto.description && dto.description !== boardCard.description) {
      await this.boardActionService.createAction(
        boardCard.board_column.board,
        user,
        BoardActionType.UPDATE_CARD_DESCRIPTION,
        boardCard
      );
    }

    if (dto.boardColumnId && dto.boardColumnId !== boardCard.board_column.id) {
      const newColumn = await this.boardColumnService.doesExist(dto.boardColumnId);
      await this.boardActionService.createAction(
        boardCard.board_column.board,
        user,
        BoardActionType.MOVE_CARD_TO_COLUMN,
        boardCard,
        null,
        {
          oldColumn: boardCard.board_column.title,
          newColumn: newColumn.title
        }
      );
    }

    if (dto.priority && dto.priority !== boardCard.priority) {
      await this.boardActionService.createAction(
        boardCard.board_column.board,
        user,
        BoardActionType.UPDATE_CARD_PRIORITY,
        boardCard,
        null,
        {
          old: boardCard.priority,
          new: dto.priority
        }
      );
    }

    if (dto.dueDate && dto.dueDate !== boardCard.due_date) {
      await this.boardActionService.createAction(
        boardCard.board_column.board,
        user,
        BoardActionType.UPDATE_CARD_DUE_DATE,
        boardCard,
        null,
        {
          old: boardCard.due_date,
          new: dto.dueDate
        }
      );
    }

    // Обновляем данные в бд
    await this.boardCardService.updateCard(boardCard, dto);
  }
}
