import { ApiProperty } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';

export class CreateBoardMemberDto {
  @ApiProperty({
    example: 12,
    description: 'The unique identifier of the board to which the member is being added.'
  })
  @IsNumber()
  boardId: number;

  @ApiProperty({
    example: 4,
    description: 'The unique identifier of the user who is being added as a member to the board.'
  })
  @IsNumber()
  userId: number;
}
