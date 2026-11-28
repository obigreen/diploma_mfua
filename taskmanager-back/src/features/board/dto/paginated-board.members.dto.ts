import { BoardMemberViewDto } from '../api/view-dto/board-member.view-dto';
import { ApiProperty } from '@nestjs/swagger';

export class PaginatedBoardMembersDto {
  @ApiProperty({ example: 100 })
  totalCount: number;

  @ApiProperty({ example: 10 })
  pagesCount: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  pageSize: number;

  @ApiProperty({ type: [BoardMemberViewDto] })
  items: BoardMemberViewDto[];
}
