import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UserService } from '../../../../user-account/application/user.service';
import { TimeTrackingService } from '../../time-tracking.service';
import { UpdateTimeTrackingDto } from '../../../api/input-dto/time-tracking/update-time-tracking.dto';

/**
 * Команда для создания новой доски.
 *
 * @param dto - DTO с данными для создания доски.
 * @param userId - Идентификатор пользователя, создающего доску.
 */
export class UpdateTimeTrackingCommand {
  constructor(
    public readonly id: number,
    public readonly dto: UpdateTimeTrackingDto,
    public readonly authUserId: number
  ) {}
}

/**
 * Обработчик команды 'UpdateTimeTrackingCommand', выполняющий создание новой доски.
 */
@CommandHandler(UpdateTimeTrackingCommand)
export class UpdateTimeTrackingUseCase implements ICommandHandler<UpdateTimeTrackingCommand, void> {
  constructor(
    private readonly userService: UserService,
    private readonly timeTrackingService: TimeTrackingService
  ) {}

  /**
   * Выполняет создание новой доски.
   *
   * @param command - Команда 'UpdateTimeTrackingCommand', содержащая данные для создания доски.
   *
   * @returns Промис, который разрешается идентификатором созданной доски.
   * @throws {NotFoundDomainException}, если пользователь не найден.
   */
  async execute(command: UpdateTimeTrackingCommand): Promise<void> {
    const { id, dto, authUserId } = command;
    await this.userService.doesExist(authUserId);
    await this.timeTrackingService.updateTimeTracking(id, authUserId, dto);
  }
}
