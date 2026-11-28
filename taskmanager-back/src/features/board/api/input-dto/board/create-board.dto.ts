import { ApiProperty } from '@nestjs/swagger';
import { IsStringWithTrim } from '../../../../../core/decorators/is-string-with-trim';
import { IsBoolean, IsOptional, IsString, Matches } from 'class-validator';

export class CreateBoardDto {
  @ApiProperty({
    example: 'Project Planning',
    description: 'The name of the board. This should be a concise and descriptive title for the board.'
  })
  @IsStringWithTrim(1, 50)
  title: string;

  @IsOptional()
  @IsString()
  @Matches(/^[a-z]+(-[a-z]+)*$/, {
    message: 'Project name must be a single word in English (example: project) or in kebab-case (example: task-manager)',
  })
  projectName?: string;

  @ApiProperty({
    example: 'This board is for planning our upcoming project.',
    description:
      'A detailed description of the board. This can include any relevant information about the purpose and scope of the board.'
  })
  @IsOptional()
  @IsStringWithTrim(1, 255)
  description?: string;

  @ApiProperty({
    example: false,
    description:
      'A boolean value indicating whether the board is private. If set to true, the board will only be visible to specific users.'
  })
  @IsOptional()
  @IsBoolean()
  isPrivate?: boolean;
}
