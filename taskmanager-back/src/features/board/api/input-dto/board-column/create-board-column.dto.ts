import { ApiProperty } from '@nestjs/swagger';
import { IsStringWithTrim } from '../../../../../core/decorators/is-string-with-trim';
import { IsNumber, IsOptional } from 'class-validator';

export class CreateBoardColumnDto {
  @ApiProperty({
    example: 12,
    description: 'The unique identifier of the board to which this column belongs.'
  })
  @IsNumber()
  boardId: number;

  @ApiProperty({
    example: 'To Do',
    description: 'The title of the column. Max length is 1 and 50 characters.'
  })
  @IsStringWithTrim(1, 50)
  title: string;

  @ApiProperty({
    example: 'Tasks that need to be done',
    description: 'A short description of the column. Optional field. Max length is 100 characters.'
  })
  @IsOptional()
  @IsStringWithTrim(1, 100)
  description: string;
}
