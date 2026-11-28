import { ApiProperty } from '@nestjs/swagger';
import { BoardColumn } from '../../domain/board-column';

export class BoardColumnViewDto {
  @ApiProperty({
    description: 'The unique identifier of the board column.',
    example: 1
  })
  id: number;

  @ApiProperty({
    description: '',
    example: 123
  })
  boardId: number;

  @ApiProperty({
    description: 'The title of the board column.',
    example: 'Project Planning'
  })
  title: string;

  @ApiProperty({
    description: 'A detailed description of the board column.',
    example: 'This board column is for planning our upcoming project.'
  })
  description: string;

  @ApiProperty({
    description: 'The position of the column in the board, represented by a number indicating its order.',
    example: 1
  })
  order: number;

  @ApiProperty({
    description: 'The date and time when the board was created.',
    example: '2023-10-01T00:00:00Z'
  })
  createdAt: Date;

  @ApiProperty({
    description: 'The date and time when the column was archived.',
    example: '2023-10-01T00:00:00Z'
  })
  deletedAt: Date;

  static mapToView(boardColumn: BoardColumn): BoardColumnViewDto {
    const boardColumnViewDto: BoardColumnViewDto = new BoardColumnViewDto();

    boardColumnViewDto.id = boardColumn.id;
    boardColumnViewDto.boardId = boardColumn.board.id;
    boardColumnViewDto.title = boardColumn.title;
    boardColumnViewDto.order = boardColumn.order;
    boardColumnViewDto.createdAt = boardColumn.created_at;
    boardColumnViewDto.deletedAt = boardColumn.deleted_at ?? null;

    return boardColumnViewDto;
  }
}
