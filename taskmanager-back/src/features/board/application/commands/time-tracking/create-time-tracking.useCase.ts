import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Board } from '../../../domain/board';
import { BoardService } from '../../board.service';
import { User } from '../../../../user-account/domain/user';
import { UserService } from '../../../../user-account/application/user.service';
import { CreateTimeTrackingDto } from '../../../api/input-dto/time-tracking/create-time-tracking.dto';
import { BoardCardService } from '../../board-card.service';
import { BoardCard } from '../../../domain/board-card';
import { TimeTrackingService } from '../../time-tracking.service';

/**
 * Команда для создания новой доски.
 *
 * @param dto - DTO с данными для создания доски.
 * @param userId - Идентификатор пользователя, создающего доску.
 */
export class CreateTimeTrackingCommand {
  constructor(
    public readonly dto: CreateTimeTrackingDto,
    public readonly authUserId: number
  ) {}
}

/**
 * Обработчик команды 'CreateTimeTrackingCommand', выполняющий создание новой доски.
 */
@CommandHandler(CreateTimeTrackingCommand)
export class CreateTimeTrackingUseCase implements ICommandHandler<CreateTimeTrackingCommand, number> {
  constructor(
    private readonly boardService: BoardService,
    private readonly userService: UserService,
    private readonly boardCardService: BoardCardService,
    private readonly timeTrackingService: TimeTrackingService
  ) {}

  /**
   * Выполняет создание новой доски.
   *
   * @param command - Команда 'CreateTimeTrackingCommand', содержащая данные для создания доски.
   *
   * @returns Промис, который разрешается идентификатором созданной доски.
   * @throws {NotFoundDomainException}, если пользователь не найден.
   */
  async execute(command: CreateTimeTrackingCommand): Promise<number> {
    const { dto, authUserId } = command;
    const user: User = await this.userService.doesExist(authUserId);
    const board: Board = await this.boardService.doesExist(dto.boardId);
    const boardCard: BoardCard = await this.boardCardService.doesExist(dto.boardCardId);
    return await this.timeTrackingService.createTimeTracking(user, board, boardCard, dto.date, dto.totalTime);
  }
}
