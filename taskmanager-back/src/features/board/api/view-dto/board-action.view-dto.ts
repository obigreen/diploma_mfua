import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BoardAction, BoardActionType } from '../../domain/board-action';

export class BoardActionViewDto {
  @ApiProperty({ example: 1, description: 'Уникальный идентификатор действия' })
  id: number;

  @ApiProperty({ example: 2, description: 'Идентификатор пользователя, совершившего действие' })
  userId: number;

  @ApiProperty({ example: 2, description: 'Идентификатор пользователя, совершившего действие' })
  targetUserId: number;

  @ApiProperty({ example: 3, description: 'Идентификатор доски, на которой совершено действие' })
  boardId: number;

  @ApiProperty({ example: 5, description: 'Идентификатор карточки, если действие связано с карточкой', required: false })
  @ApiPropertyOptional()
  boardCardId?: number;

  @ApiProperty({ example: 'create_card', description: 'Тип действия (например, создание карточки, перемещение и т. д.)' })
  actionType: BoardActionType;

  @ApiProperty({ example: 'создал(а) карточку', description: 'Дополнительные сведения о действии' })
  details: string;

  @ApiProperty({ example: '2024-03-11T10:30:45.123Z', description: 'Дата и время создания действия' })
  createdAt: Date;

  /**
   * Преобразует сущность 'BoardAction' в 'BoardActionViewDto'.
   *
   * @param boardAction - Сущность действия на доске.
   * @returns Объект 'BoardActionViewDto', содержащий представление действия.
   */
  static mapToView(boardAction: BoardAction): BoardActionViewDto {
    const boardActionViewDto: BoardActionViewDto = new BoardActionViewDto();
    boardActionViewDto.id = boardAction.id;
    boardActionViewDto.userId = boardAction.user.id;
    if (boardAction.targetUser) {
      boardActionViewDto.targetUserId = boardAction.targetUser.id;
    }
    boardActionViewDto.boardId = boardAction.board.id;
    boardActionViewDto.boardCardId = boardAction.board_card ? boardAction.board_card.id : null;
    boardActionViewDto.actionType = boardAction.action_type;
    boardActionViewDto.details = boardAction.details;
    boardActionViewDto.createdAt = boardAction.created_at;

    return boardActionViewDto;
  }
}
