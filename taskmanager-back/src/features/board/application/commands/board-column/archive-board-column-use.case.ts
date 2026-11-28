import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BoardColumnRepository } from '../../../infrastructure/board-column.repository';
import { BoardColumn } from '../../../domain/board-column';
import { ForbiddenDomainException, NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';
import { User } from '../../../../user-account/domain/user';
import { UserRepository } from '../../../../user-account/infrastructure/user.repository';
import { RoleType } from '../../../../user-account/domain/role';

export class ArchiveBoardColumnCommand {
  constructor(
    public readonly id: number,
    public readonly userId: number
  ) {}
}

@CommandHandler(ArchiveBoardColumnCommand)
export class ArchiveBoardColumnUseCase implements ICommandHandler<ArchiveBoardColumnCommand, number | void> {
  constructor(
    private readonly boardColumnRepository: BoardColumnRepository,
    private readonly userRepository: UserRepository
  ) {}

  async execute(command: ArchiveBoardColumnCommand): Promise<number | void> {
    const { id, userId } = command;

    // Проверяем, существует ли колонка
    const boardColumn: BoardColumn | null = await this.boardColumnRepository.findById(id);
    if (!boardColumn) {
      throw new NotFoundDomainException('Board column not found');
    }

    // Проверяем, существует ли пользователь
    const user: User | null = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundDomainException('User not found');
    }

    // Если пользователь SUPER_ADMIN или является создателем доски, то перемещаем колонку в архив
    if (user.role.name === RoleType.SUPER_ADMIN || boardColumn.board.user.id === user.id) {
      boardColumn.deleted_at = new Date();
      const archivedColumn: BoardColumn = await this.boardColumnRepository.deleteOrArchive(id, boardColumn,true) as BoardColumn;
      return archivedColumn.id;
    } else {
      // Иначе выбрасываем ошибку
      throw new ForbiddenDomainException('Only the creator of the board or super admin can archive the column');
    }
  }
}
