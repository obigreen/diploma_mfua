import { ApiProperty } from '@nestjs/swagger';

export class TotalTimeByCardViewDto {
  @ApiProperty({
    description: 'ID of the board',
    example: 42
  })
  boardId: number;

  @ApiProperty({
    description: 'ID of the board card',
    example: 42
  })
  boardCardId: number;

  @ApiProperty({
    description: 'Total time tracked for the card (HH:MM:SS)',
    example: '04:30:00'
  })
  totalTime: string;
}
