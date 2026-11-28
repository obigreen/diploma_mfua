import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString, Matches } from 'class-validator';

export class UpdateTimeTrackingDto {
  @ApiProperty({
    example: '1н 2д 3ч 30м',
    description: 'Общее затраченное время (недели, дни, часы, минуты)'
  })
  @IsOptional()
  @IsString()
  @Matches(/^(\d+\s*н)?\s*(\d+\s*д)?\s*(\d+\s*ч)?\s*(\d+\s*м)?$/, {
    message: 'Неверный формат времени. Используй, например: "1н 2д 3ч 30м"',
  })
  totalTime?: string;

  @ApiProperty({
    example: '2025-05-07',
    description: 'Дата, к которой относится учёт времени'
  })
  @IsOptional()
  @IsDateString({}, { message: 'Дата должна быть в формате YYYY-MM-DD' })
  date?: string;
}
