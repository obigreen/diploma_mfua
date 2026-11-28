import { ApiProperty } from '@nestjs/swagger';
import { BoardMember } from '../../domain/board-member';

export class BoardMemberViewDto {
  @ApiProperty({
    description: 'The unique identifier of the board.',
    example: 1
  })
  id: number;

  @ApiProperty({
    description: 'The unique identifier of the board.',
    example: 123
  })
  boardId: number;

  @ApiProperty({
    description: 'The unique identifier of the member of the board.',
    example: 123
  })
  memberId: number;

  @ApiProperty({
    description: 'The full name of member',
    example: 'Testivic Testovii'
  })
  fullName: string;

  @ApiProperty({
    description: 'The username of member',
    example: 'testovic28'
  })
  username: string;

  @ApiProperty({
    description: 'The email of member',
    example: 'testovic@gmail.com'
  })
  email: string;

  @ApiProperty({
    description: 'The role of member',
    example: 'user'
  })
  roleName: string;

  @ApiProperty({
    description: 'The date and time when the user was joined to the board.',
    example: '2023-10-01T00:00:00Z'
  })
  joinedAt: Date;

  static mapToView(boardMember: BoardMember): BoardMemberViewDto {
    const boardMemberViewDto: BoardMemberViewDto = new BoardMemberViewDto();

    boardMemberViewDto.id = boardMember.id;
    boardMemberViewDto.boardId = boardMember.board.id;
    boardMemberViewDto.memberId = boardMember.user.id;
    boardMemberViewDto.fullName = boardMember.user.first_name + ' ' + boardMember.user.last_name;
    boardMemberViewDto.username = boardMember.user.username;
    boardMemberViewDto.email = boardMember.user.email;
    boardMemberViewDto.roleName = boardMember.user.role.description;
    boardMemberViewDto.joinedAt = boardMember.joined_at;

    return boardMemberViewDto;
  }
}
