import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsNumber, IsString, Matches } from 'class-validator';

export class CreateTimeTrackingDto {
  @ApiProperty({
    example: 3,
    description: 'ID of the board the card belongs to.'
  })
  @IsNumber()
  @IsNotEmpty()
  boardId: number;

  @ApiProperty({
    example: 42,
    description: 'ID of the board card the time is tracked for.'
  })
  @IsNumber()
  @IsNotEmpty()
  boardCardId: number;

  @ApiProperty({ example: '2025-05-05' })
  @IsDateString()
  date: string;

  @ApiProperty({
    example: '1н 2д 3ч 45м',
    description: 'Total time spent, e.g., "1н", "2д", "3ч", "45м", or combined like "1н 2д 3ч 45м".'
  })
  @IsString()
  @Matches(/^(\d+\s*н)?\s*(\d+\s*д)?\s*(\d+\s*ч)?\s*(\d+\s*м)?$/, {
    message: 'totalTime must be in format like "1н", "2д", "3ч", "45м", or combined like "1н 2д 3ч 45м"'
  })
  totalTime: string;
}
