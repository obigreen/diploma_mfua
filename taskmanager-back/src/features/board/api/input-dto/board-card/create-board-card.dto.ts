import { ApiProperty } from '@nestjs/swagger';
import { IsStringWithTrim } from '../../../../../core/decorators/is-string-with-trim';
import { IsDate, IsEnum, IsNumber, IsOptional } from 'class-validator';
import { CardPriorityType } from '../../../domain/board-card';

export class CreateBoardCardDto {
  @ApiProperty({
    example: 5,
    description: 'The ID of the board column where this card will be created.'
  })
  @IsNumber()
  boardColumnId: number;

  @ApiProperty({
    example: 'Implement user authentication',
    description: 'The title of the board card. Must be between 1 and 50 characters.'
  })
  @IsStringWithTrim(1, 50)
  title: string;

  @ApiProperty({
    example: 'This task involves setting up JWT-based authentication for users.',
    description: 'A detailed description of the board card (optional). Must be between 1 and 5000 characters.',
    required: false
  })
  @IsOptional()
  @IsStringWithTrim(1, 5000)
  description?: string;

  @ApiProperty({
    example: 3,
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
    example: '2024-06-15T18:00:00Z',
    description: 'The due date for completing the task (optional). Must be a valid date.',
    required: false
  })
  @IsOptional()
  @IsDate()
  dueDate?: Date;
}
