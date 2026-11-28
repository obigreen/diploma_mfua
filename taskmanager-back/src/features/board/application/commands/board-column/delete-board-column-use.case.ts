import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BoardColumnRepository } from '../../../infrastructure/board-column.repository';
import { BoardColumn } from '../../../domain/board-column';
import { ForbiddenDomainException, NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';
import { DeleteWithQueryParams } from '../../../dto/delete-board-with-query-params.input-dto';
import { User } from '../../../../user-account/domain/user';
import { RoleType } from '../../../../user-account/domain/role';
import { UserRepository } from '../../../../user-account/infrastructure/user.repository';

export class DeleteBoardColumnCommand {
  constructor(
    public readonly id: number,
    public readonly userId: number
  ) {}
}

@CommandHandler(DeleteBoardColumnCommand)
export class DeleteBoardColumnUseCase implements ICommandHandler<DeleteBoardColumnCommand, void> {
  constructor(
    private readonly boardColumnRepository: BoardColumnRepository,
    private readonly userRepository: UserRepository
  ) {}

  async execute(command: DeleteBoardColumnCommand): Promise<void> {
    const { id, userId } = command;

    // Проверяем, существует ли колонка
    const boardColumn: BoardColumn | null = await this.boardColumnRepository.findById(id, true);
    if (!boardColumn) {
      throw new NotFoundDomainException('Board column not found');
    }

    // Проверяем, существует ли пользователь
    const user: User | null = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundDomainException('User not found');
    }

    // Если пользователь SUPER_ADMIN или является создателем доски, то удаляем колонку навсегда
    if (user.role.name === RoleType.SUPER_ADMIN || boardColumn.board.user.id === user.id) {
      await this.boardColumnRepository.deleteOrArchive(id);
    } else {
      // Иначе выбрасываем ошибку
      throw new ForbiddenDomainException('Only the creator of the board or super admin can delete the column');
    }
  }
}
