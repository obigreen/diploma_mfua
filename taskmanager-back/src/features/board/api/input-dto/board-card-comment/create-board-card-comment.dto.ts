import { ApiProperty } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';
import { IsStringWithTrim } from '../../../../../core/decorators/is-string-with-trim';

export class CreateBoardCardCommentDto {
  @ApiProperty({
    example: 1,
    description: 'Unique ID of the board card where the user is adding a comment.'
  })
  @IsNumber()
  boardCardId: number;

  @ApiProperty({
    example: 'Task accepted',
    description: 'The textual content of the comment.'
  })
  @IsStringWithTrim(1, 3000)
  text: string;
}
