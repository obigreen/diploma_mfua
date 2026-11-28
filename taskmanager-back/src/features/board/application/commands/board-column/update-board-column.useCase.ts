import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BoardRepository } from '../../../infrastructure/board.repository';
import { BoardColumnRepository } from '../../../infrastructure/board-column.repository';
import { BoardColumn } from '../../../domain/board-column';
import { PartialUpdateBoardColumnDto } from '../../../api/input-dto/board-column/partial-update-board-column.dto';
import { BadRequestDomainException, NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';

export class UpdateBoardColumnCommand {
  constructor(
    public readonly id: number,
    public readonly dto: PartialUpdateBoardColumnDto
  ) {}
}

@CommandHandler(UpdateBoardColumnCommand)
export class UpdateBoardColumnUseCase implements ICommandHandler<UpdateBoardColumnCommand, void> {
  constructor(
    private readonly boardRepository: BoardRepository,
    private readonly boardColumnRepository: BoardColumnRepository
  ) {}

  async execute(command: UpdateBoardColumnCommand): Promise<void> {
    const { id, dto } = command;

    // Проверяем, что колонка на этой доске существует
    const boardColumn: BoardColumn | null = await this.boardColumnRepository.findById(id);
    if (!boardColumn) {
      throw new NotFoundDomainException('Board column not found');
    }

    // Оставляем только те поля, которые реально переданы в dto
    const updatableFields: Partial<BoardColumn> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined) {
        updatableFields[key] = value;
      }
    }

    // Если нет данных для обновления – выбрасываем исключение
    if (Object.keys(updatableFields).length === 0) {
      throw new BadRequestDomainException('No fields provided for update');
    }

    // Передаём только изменённые поля в репозиторий
    await this.boardColumnRepository.update(boardColumn.id, updatableFields);
  }
}
