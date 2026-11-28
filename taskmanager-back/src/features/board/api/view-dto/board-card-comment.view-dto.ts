import { ApiProperty } from '@nestjs/swagger';
import { BoardCardComment } from '../../domain/board-card-comment';

export class BoardCardCommentViewDto {
  @ApiProperty({
    description: 'The unique identifier of the card comment.',
    example: 1
  })
  id: number;

  @ApiProperty({
    description: 'The unique identifier of the board card.',
    example: 123
  })
  boardCardId: number;

  @ApiProperty({
    description: 'The unique identifier of the commentator of the comment.',
    example: 123
  })
  commentatorId: number;

  @ApiProperty({
    description: 'The content of comment.',
    example: 'Some text'
  })
  text: string;

  @ApiProperty({
    description: 'The date and time when the user created the comment.',
    example: '2023-10-01T00:00:00Z'
  })
  createdAt: Date;

  @ApiProperty({
    description: 'The date and time when the user updated the comment.',
    example: '2023-10-01T00:00:00Z'
  })
  updatedAt: Date;

  static mapToView(boardCardComment: BoardCardComment): BoardCardCommentViewDto {
    const boardCardCommentViewDto: BoardCardCommentViewDto = new BoardCardCommentViewDto();

    boardCardCommentViewDto.id = boardCardComment.id;
    boardCardCommentViewDto.boardCardId = boardCardComment.board_card.id;
    boardCardCommentViewDto.commentatorId = boardCardComment.user.id;
    boardCardCommentViewDto.text = boardCardComment.text;
    boardCardCommentViewDto.createdAt = boardCardComment.created_at;
    boardCardCommentViewDto.updatedAt = boardCardComment.updated_at;

    return boardCardCommentViewDto;
  }
}
