import { ApiProperty } from '@nestjs/swagger';
import { BoardMember } from '../../domain/board-member';
import {BoardCardMember} from "../../domain/board-card-member";

export class BoardCardMemberViewDto {
  @ApiProperty({
    description: 'The unique identifier of the card member.',
    example: 1
  })
  id: number;

  @ApiProperty({
    description: 'The unique identifier of the board card.',
    example: 123
  })
  boardCardId: number;

  @ApiProperty({
    description: 'The unique identifier of the member of the board.',
    example: 123
  })
  memberId: number;

  @ApiProperty({
    description: 'The date and time when the user was joined to the board.',
    example: '2023-10-01T00:00:00Z'
  })
  joinedAt: Date;

  static mapToView(boardCardMember: BoardCardMember): BoardCardMemberViewDto {
    const boardCardMemberViewDto: BoardCardMemberViewDto = new BoardCardMemberViewDto();

    boardCardMemberViewDto.id = boardCardMember.id;
    boardCardMemberViewDto.boardCardId = boardCardMember.board_card.id;
    boardCardMemberViewDto.memberId = boardCardMember.user.id;
    boardCardMemberViewDto.joinedAt = boardCardMember.joined_at;

    return boardCardMemberViewDto;
  }
}
