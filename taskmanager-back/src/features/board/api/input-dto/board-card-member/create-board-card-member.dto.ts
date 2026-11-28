import { ApiProperty } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';

export class CreateBoardCardMemberDto {
  @ApiProperty({
    example: 1,
    description: 'The ID of the board card to which the user will be assigned.'
  })
  @IsNumber()
  boardCardId: number;

  @ApiProperty({
    example: 1,
    description: 'The ID of the user who will be assigned as a member of the board card.'
  })
  @IsNumber()
  userId: number;
}
