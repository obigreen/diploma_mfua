import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TimeTracking } from '../domain/time-tracking';

/**
 * Репозиторий для управления данными трекинга времени.
 */
export class TimeTrackingRepository {
  constructor(
    @InjectRepository(TimeTracking)
    private readonly repository: Repository<TimeTracking>
  ) {}

  async findById(id: number) {
    return this.repository
      .createQueryBuilder('time_tracking')
      .leftJoinAndSelect('time_tracking.user', 'user')
      .where('time_tracking.id = :id', { id })
      .getOne();
  }

  async findByUserAndCard(userId: number, boardCardId: number): Promise<TimeTracking | null> {
    return this.repository
      .createQueryBuilder('time_tracking')
      .leftJoinAndSelect('time_tracking.user', 'user')
      .leftJoinAndSelect('time_tracking.board_card', 'board_card')
      .where('user.id = :userId', { userId })
      .andWhere('board_card.id = :boardCardId', { boardCardId })
      .getOne();
  }

  async findByUserCardAndDate(userId: number, boardCardId: number, date: string): Promise<TimeTracking | null> {
    return this.repository
      .createQueryBuilder('time_tracking')
      .leftJoinAndSelect('time_tracking.user', 'user')
      .leftJoinAndSelect('time_tracking.board_card', 'board_card')
      .where('time_tracking.user = :userId', { userId })
      .andWhere('time_tracking.board_card = :boardCardId', { boardCardId })
      .andWhere('time_tracking.date = :date', { date })
      .getOne();
  }

  async save(timeTracking: TimeTracking): Promise<TimeTracking> {
    return await this.repository.save(timeTracking);
  }

  async sumIntervals(i1: string, i2: string): Promise<string> {
    // делаем сложение в SQL, чтобы избежать багов с Date/Duration в JS
    const result = await this.repository.query(`SELECT ($1::interval + $2::interval)::text as sum`, [i1, i2]);
    return result[0].sum;
  }

  async delete(timeTracking: TimeTracking): Promise<void> {

    await this.repository.remove(timeTracking);
  }
}
