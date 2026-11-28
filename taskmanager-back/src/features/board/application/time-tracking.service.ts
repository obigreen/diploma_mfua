import { Injectable } from '@nestjs/common';
import { TimeTrackingRepository } from '../infrastructure/time-tracking.repository';
import { TimeTracking } from '../domain/time-tracking';
import { Board } from '../domain/board';
import { BoardCard } from '../domain/board-card';
import { User } from '../../user-account/domain/user';
import {
  BadRequestDomainException,
  ForbiddenDomainException,
  NotFoundDomainException
} from '../../../exeptions/domain-exceptions';
import { UpdateTimeTrackingDto } from '../api/input-dto/time-tracking/update-time-tracking.dto';

/**
 * Сервис для управления трекингом времени.
 */
@Injectable()
export class TimeTrackingService {
  constructor(private readonly timeTrackingRepository: TimeTrackingRepository) {}

  async doesExists(id: number) {
    const timeTracking: TimeTracking = await this.timeTrackingRepository.findById(id);
    if (!timeTracking) {
      throw new BadRequestDomainException('Time tracking not found');
    }

    return timeTracking;
  }

  async createTimeTracking(user: User, board: Board, boardCard: BoardCard, date: string, totalTime: string) {
    const parsedTime: string = this.parseToInterval(totalTime);

    const newTracking: TimeTracking = new TimeTracking();
    newTracking.user = user;
    newTracking.board = board;
    newTracking.board_card = boardCard;
    newTracking.total_time = parsedTime;
    newTracking.date = date;

    const created: TimeTracking = await this.timeTrackingRepository.save(newTracking);
    return created.id;
  }

  async updateTimeTracking(id: number, userId: number, dto: UpdateTimeTrackingDto): Promise<void> {
    const tracking: TimeTracking = await this.timeTrackingRepository.findById(id);
    if (!tracking) throw new NotFoundDomainException('Time tracking not found');
    if (tracking.user.id !== userId) {
      throw new ForbiddenDomainException('You can only edit your own time tracking');
    }

    if (dto.totalTime) {
      tracking.total_time = this.parseToInterval(dto.totalTime);
    }

    if (dto.date) {
      tracking.date = dto.date;
    }

    console.log(tracking);
    await this.timeTrackingRepository.save(tracking);
  }

  private parseToInterval(input: string): string {
    const weeks = parseInt(input.match(/(\d+)\s*н/)?.[1] || '0', 10);
    const days = parseInt(input.match(/(\d+)\s*д/)?.[1] || '0', 10);
    const hours = parseInt(input.match(/(\d+)\s*ч/)?.[1] || '0', 10);
    const minutes = parseInt(input.match(/(\d+)\s*м/)?.[1] || '0', 10);

    const totalHours = weeks * 5 * 8 + days * 8 + hours;
    const totalMinutes = minutes;

    const hh = `${totalHours}`.padStart(2, '0');
    const mm = `${totalMinutes}`.padStart(2, '0');

    return `${hh}:${mm}:00`;
  }
}
