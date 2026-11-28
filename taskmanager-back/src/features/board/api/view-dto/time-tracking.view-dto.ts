import { ApiProperty } from '@nestjs/swagger';
import { TimeTracking } from '../../domain/time-tracking';

export class TimeTrackingViewDto {
  @ApiProperty({
    description: 'The unique identifier of the time tracking.',
    example: 1
  })
  id: number;

  @ApiProperty({
    description: 'ID of the board this tracking belongs to.',
    example: 42
  })
  boardId: number;

  @ApiProperty({
    description: 'ID of the board card this tracking belongs to.',
    example: 42
  })
  boardCardId: number;

  @ApiProperty({
    description: 'ID of the user who tracked the time.',
    example: 7
  })
  userId: number;

  fullName: string;

  @ApiProperty({
    description: 'Total time spent, in ISO 8601 duration format.',
    example: 'PT1H30M'
  })
  totalTime: string;

  date: string;

  @ApiProperty({
    description: 'The timestamp when the time tracking was created.',
    example: '2025-05-04T10:15:30Z'
  })
  createdAt: Date;

  static mapToView(timeTracking: TimeTracking): TimeTrackingViewDto {
    const timeTrackingViewDto: TimeTrackingViewDto = new TimeTrackingViewDto();

    timeTrackingViewDto.id = timeTracking.id;
    timeTrackingViewDto.userId = timeTracking.user.id;
    timeTrackingViewDto.fullName = timeTracking.user.first_name + ' ' + timeTracking.user.last_name;
    timeTrackingViewDto.boardId = timeTracking.board?.id ?? null;
    if (timeTracking.board_card) {
      timeTrackingViewDto.boardCardId = timeTracking.board_card.id;
    }
    timeTrackingViewDto.date = timeTracking.date;
    timeTrackingViewDto.totalTime = timeTracking.total_time;
    timeTrackingViewDto.createdAt = timeTracking.created_at;

    return timeTrackingViewDto;
  }
}
