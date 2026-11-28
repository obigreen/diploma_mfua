import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TimeTracking } from '../../domain/time-tracking';
import { NotFoundDomainException } from '../../../../exeptions/domain-exceptions';
import { TimeTrackingViewDto } from '../../api/view-dto/time-tracking.view-dto';
import { TotalTimeByCardViewDto } from '../../api/view-dto/total-time-by-card.view-dto';

/**
 * Репозиторий для маппинга данных трекинга времени.
 * Отвечает за преобразование данных из базы в представление.
 */
export class TimeTrackingQueryRepository {
  constructor(
    @InjectRepository(TimeTracking)
    private readonly repository: Repository<TimeTracking>
  ) {}

  async findAll(): Promise<TimeTrackingViewDto[]> {
    const timeTrackings = await this.repository
      .createQueryBuilder('tt')
      .leftJoinAndSelect('tt.user', 'user')
      .leftJoinAndSelect('tt.board', 'board')
      .leftJoinAndSelect('tt.board_card', 'card')
      .getMany();

    return timeTrackings.map(TimeTrackingViewDto.mapToView);
  }

  async findById(id: number): Promise<TimeTrackingViewDto> {
    const timeTracking: TimeTracking = await this.repository
      .createQueryBuilder('tt')
      .leftJoinAndSelect('tt.user', 'u')
      .leftJoinAndSelect('tt.board', 'board')
      .leftJoinAndSelect('tt.board_card', 'board_card')
      .where('tt.id = :id', { id })
      .getOne();

    if (!timeTracking) {
      throw new NotFoundDomainException('Time tracking not found');
    }

    return TimeTrackingViewDto.mapToView(timeTracking);
  }

  async findByBoardId(boardId: number): Promise<TotalTimeByCardViewDto[]> {
    const timeTracking = await this.repository
      .createQueryBuilder('tt')
      .leftJoin('tt.board_card', 'board_card')
      .leftJoin('tt.board', 'board')
      .select('SUM(tt.total_time)', 'total_time')
      .addSelect('board_card.id', 'board_card_id')
      .where('board.id = :boardId', { boardId })
      .groupBy('board_card.id')
      .getRawMany();

    return timeTracking.map(row => ({
      boardId,
      boardCardId: +row.board_card_id,
      totalTime: row.total_time ?? '00:00:00'
    }));
  }

  async findByBoardIdAndUserId(boardId: number, userId: number): Promise<TotalTimeByCardViewDto[]> {
    const timeTracking = await this.repository
      .createQueryBuilder('tt')
      .leftJoin('tt.board_card', 'board_card')
      .leftJoin('tt.board', 'board')
      .leftJoin('tt.user', 'user')
      .select('SUM(tt.total_time)', 'total_time')
      .addSelect('board_card.id', 'board_card_id')
      .where('board.id = :boardId', { boardId })
      .andWhere('user.id = :userId', { userId })
      .groupBy('board_card.id')
      .getRawMany();

    return timeTracking.map(row => ({
      boardId,
      boardCardId: +row.board_card_id,
      totalTime: row.total_time ?? '00:00:00'
    }));
  }

  async findByUserAndBoard(boardId: number): Promise<TimeTrackingViewDto[]> {
    const timeTrackings: TimeTracking[] = await this.repository
      .createQueryBuilder('tt')
      .leftJoinAndSelect('tt.user', 'user')
      .leftJoinAndSelect('tt.board', 'board')
      .leftJoinAndSelect('tt.board_card', 'board_card')
      .where('board.id = :boardId', { boardId })
      .getMany();

    return timeTrackings.map(TimeTrackingViewDto.mapToView);
  }
}
