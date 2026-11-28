import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { TimeTrackingService } from '../../time-tracking.service';
import { UserService } from '../../../../user-account/application/user.service';
import { User } from '../../../../user-account/domain/user';
import { TimeTracking } from '../../../domain/time-tracking';
import { RoleType } from '../../../../user-account/domain/role';
import { ForbiddenException } from '@nestjs/common';
import { TimeTrackingRepository } from '../../../infrastructure/time-tracking.repository';

/**
 * Команда для создания новой доски.
 *
 * @param dto - DTO с данными для создания доски.
 * @param userId - Идентификатор пользователя, создающего доску.
 */
export class DeleteTimeTrackingCommand {
  constructor(
    public readonly id: number,
    public readonly authUserId: number
  ) {}
}

/**
 * Обработчик команды 'DeleteTimeTrackingCommand', выполняющий создание новой доски.
 */
@CommandHandler(DeleteTimeTrackingCommand)
export class DeleteTimeTrackingUseCase implements ICommandHandler<DeleteTimeTrackingCommand, void> {
  constructor(
    private readonly userService: UserService,
    private readonly timeTrackingService: TimeTrackingService,
    private readonly timeTrackingRepository: TimeTrackingRepository
  ) {}

  /**
   * Выполняет создание новой доски.
   *
   * @param command - Команда 'DeleteTimeTrackingCommand', содержащая данные для создания доски.
   *
   * @returns Промис, который разрешается идентификатором созданной доски.
   * @throws {NotFoundDomainException}, если пользователь не найден.
   */
  async execute(command: DeleteTimeTrackingCommand): Promise<void> {
    const { id, authUserId } = command;
    const authUser: User = await this.userService.doesExist(authUserId);
    const timeTracking: TimeTracking = await this.timeTrackingService.doesExists(id);

    if (authUser.id !== timeTracking.user.id && timeTracking.user.role.name !== RoleType.SUPER_ADMIN) {
      throw new ForbiddenException('You can delete only your own time tracking');
    }

    await this.timeTrackingRepository.delete(timeTracking);
  }
}
