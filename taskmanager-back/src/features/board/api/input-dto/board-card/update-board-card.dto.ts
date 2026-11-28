import { ApiProperty } from '@nestjs/swagger';
import { IsStringWithTrim } from '../../../../../core/decorators/is-string-with-trim';
import { IsDate, IsEnum, IsNumber, IsOptional } from 'class-validator';
import { CardPriorityType } from '../../../domain/board-card';
import { Type } from 'class-transformer';

export class UpdateBoardCardDto {
  @ApiProperty({
    example: 3,
    description: 'The ID of the board column to which the card should be moved (optional).',
    required: false
  })
  @IsNumber()
  @IsOptional()
  boardColumnId?: number;

  @ApiProperty({
    example: 12,
    description: 'The ID of the user assigned to the board card (optional).',
    required: false
  })
  @IsNumber()
  @IsOptional()
  userId?: number;

  @ApiProperty({
    example: 'Implement user authentication',
    description: 'The title of the board card. Must be between 1 and 50 characters (optional).',
    required: false
  })
  @IsOptional()
  @IsStringWithTrim(1, 50)
  title?: string;

  @ApiProperty({
    example: 'Set up JWT authentication for users.',
    description: 'A detailed description of the board card. Must be between 1 and 5000 characters (optional).',
    required: false
  })
  @IsOptional()
  @IsStringWithTrim(1, 5000)
  description?: string;

  @ApiProperty({
    example: 5,
    description: 'The position of the card in its column (optional).',
    required: false
  })
  @IsOptional()
  @IsNumber()
  order?: number;

  @ApiProperty({
    example: 'HIGH',
    description: 'The priority level of the board card (optional).',
    enum: CardPriorityType,
    required: false
  })
  @IsOptional()
  @IsEnum(CardPriorityType)
  priority?: CardPriorityType;

  @ApiProperty({
    example: '2024-06-15T18:00:00.000Z',
    description: 'The due date for completing the board card task (optional). Must be a valid date.',
    required: false
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  dueDate?: Date;
}
