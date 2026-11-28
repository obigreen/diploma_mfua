import { ApiProperty } from '@nestjs/swagger';
import { IsStringWithTrim } from '../../../../../core/decorators/is-string-with-trim';
import { IsBoolean, IsNumber, IsOptional, ValidateIf } from 'class-validator';

export class UpdateBoardDto {
  @ApiProperty({
    example: 'Project Planning',
    description: 'The name of the board. This should be a concise and descriptive title for the board.'
  })
  @IsOptional()
  @IsStringWithTrim(1, 50)
  title: string;

  @ApiProperty({
    example: 'This board is for planning our upcoming project.',
    description:
      'A detailed description of the board. This can include any relevant information about the purpose and scope of the board.'
  })
  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsStringWithTrim(1, 1000)
  description: string;

  @ApiProperty({
    example: 10,
    description: 'The creator of this board'
  })
  @IsOptional()
  @IsNumber()
  ownerId: number;

  @ApiProperty({
    example: false,
    description:
      'A boolean value indicating whether the board is private. If set to true, the board will only be visible to specific users.'
  })
  @IsOptional()
  @IsBoolean()
  isPrivate: boolean;
}
