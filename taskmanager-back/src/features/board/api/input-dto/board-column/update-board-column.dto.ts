import { ApiProperty } from '@nestjs/swagger';
import { IsStringWithTrim } from '../../../../../core/decorators/is-string-with-trim';
import { IsNumber, IsOptional } from 'class-validator';

export class UpdateBoardColumnDto {
  @ApiProperty({
    example: 'Order of tasks',
    description: 'The title of the column. Must be between 1 and 50 characters. Optional field.'
  })
  @IsOptional()
  @IsStringWithTrim(1, 50)
  title: string;

  @ApiProperty({
    example: 'Tasks that need to be reviewed before completion',
    description: 'A short description of the column. Can contain up to 100 characters. Optional field.'
  })
  @IsOptional()
  @IsStringWithTrim(1, 100)
  description: string;

  @ApiProperty({
    example: 3,
    description: 'The order position of the column in the board. Must be a numeric value. Optional field.'
  })
  @IsOptional()
  @IsNumber()
  order: number;
}
