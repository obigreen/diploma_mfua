import { Board } from '../../domain/board';
import { ApiProperty } from '@nestjs/swagger';

export class BoardViewDto {
  @ApiProperty({
    description: 'The unique identifier of the board.',
    example: 1
  })
  id: number;

  @ApiProperty({
    description:
      'The unique project name associated with the board. It can be a single word (e.g., "project") or in kebab-case (e.g., "task-manager").',
    example: 'task-manager'
  })
  projectName?: string;

  @ApiProperty({
    description: 'The unique identifier of the owner of the board.',
    example: 123
  })
  ownerId: number;

  @ApiProperty({
    description: 'The title of the board.',
    example: 'Project Planning'
  })
  title: string;

  @ApiProperty({
    description: 'A detailed description of the board.',
    example: 'This board is for planning our upcoming project.',
    required: false
  })
  description?: string;

  @ApiProperty({
    description: 'A boolean value indicating whether the board is private.',
    example: false
  })
  isPrivate: boolean;

  @ApiProperty({
    description: 'The date and time when the board was created.',
    example: '2023-10-01T00:00:00Z'
  })
  createdAt: Date;

  static mapToView(board: Board): BoardViewDto {
    const boardViewDto: BoardViewDto = new BoardViewDto();

    boardViewDto.id = board.id;
    boardViewDto.ownerId = board.user.id;
    boardViewDto.title = board.title;
    if (board.description) {
      boardViewDto.description = board.description;
    }
    boardViewDto.createdAt = board.created_at;

    return boardViewDto;
  }
}
