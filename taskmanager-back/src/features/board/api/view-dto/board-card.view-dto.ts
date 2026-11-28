import { ApiProperty } from '@nestjs/swagger';
import { BoardCard, CardPriorityType } from '../../domain/board-card';

export class BoardCardViewDto {
  @ApiProperty({
    description: 'The unique identifier of the board card.',
    example: 1
  })
  id: number;

  @ApiProperty({ example: 'TAS-1', description: 'Unique identifier of the task' })
  custom_id: string;

  @ApiProperty({
    description: 'The ID of the board column to which this card belongs.',
    example: 5
  })
  boardColumnId: number;

  @ApiProperty({
    description: 'The ID of the user who created this card.',
    example: 12
  })
  creatorId: number;

  @ApiProperty({
    description: 'The title of the board card.',
    example: 'Implement login feature'
  })
  title: string;

  @ApiProperty({
    description: 'A detailed description of the board card (optional).',
    example: 'This card represents the implementation of the login functionality using JWT authentication.',
    required: false
  })
  description?: string;

  @ApiProperty({
    description: 'The position of the card in its column.',
    example: 3
  })
  order: number;

  @ApiProperty({
    description: 'The priority level of the card.',
    example: 'HIGH',
    enum: CardPriorityType
  })
  priority: CardPriorityType;

  @ApiProperty({
    description: 'The due date for completing the task associated with this card (optional).',
    example: '2024-06-15T18:00:00Z',
    required: false
  })
  dueDate?: Date;

  @ApiProperty({
    description: 'The date and time when the board card was created.',
    example: '2023-10-01T00:00:00Z'
  })
  createdAt: Date;

  @ApiProperty({
    description: 'The date and time when the board card was updated.',
    example: '2023-10-01T00:00:00Z'
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'The date and time when the board card was deleted.',
    example: '2023-10-01T00:00:00Z'
  })
  deletedAt: Date;

  static mapToView(boardCard: BoardCard): BoardCardViewDto {
    const boardCardViewDto: BoardCardViewDto = new BoardCardViewDto();

    boardCardViewDto.id = boardCard.id;
    boardCardViewDto.boardColumnId = boardCard.board_column.id;
    boardCardViewDto.creatorId = boardCard.user.id;
    boardCardViewDto.title = boardCard.title;
    boardCardViewDto.description = boardCard.description ?? null;
    boardCardViewDto.order = boardCard.order;
    boardCardViewDto.priority = boardCard.priority;
    boardCardViewDto.dueDate = boardCard.due_date ?? null;
    boardCardViewDto.createdAt = boardCard.created_at;
    boardCardViewDto.updatedAt = boardCard.updated_at;
    boardCardViewDto.deletedAt = boardCard.deleted_at;

    return boardCardViewDto;
  }
}
