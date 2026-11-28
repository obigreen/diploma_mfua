import { ApiProperty } from '@nestjs/swagger';
import { IsStringWithTrim } from '../../../../../core/decorators/is-string-with-trim';

export class UpdateBoardCardCommentDto {
  @ApiProperty({
    example: 'Task accepted',
    description: 'The textual content of the comment to be updated.'
  })
  @IsStringWithTrim(1, 3000)
  text: string;
}
