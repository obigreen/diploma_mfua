import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BoardRepository } from '../../../infrastructure/board.repository';
import { Board } from '../../../domain/board';
import { CreateBoardColumnDto } from '../../../api/input-dto/board-column/create-board-column.dto';
import { BoardColumn } from '../../../domain/board-column';
import { NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';
import { BoardColumnRepository } from '../../../infrastructure/board-column.repository';

export class CreateBoardColumnCommand {
  constructor(public readonly dto: CreateBoardColumnDto) {}
}

@CommandHandler(CreateBoardColumnCommand)
export class CreateBoardColumnUseCase implements ICommandHandler<CreateBoardColumnCommand, number> {
  constructor(
    private readonly boardRepository: BoardRepository,
    private readonly boardColumnRepository: BoardColumnRepository
  ) {}

  async execute(command: CreateBoardColumnCommand): Promise<number> {
    const { dto } = command;

    const board: Board = await this.boardRepository.findById(dto.boardId);
    if (!board) {
      throw new NotFoundDomainException('Board not found');
    }

    const newBoardColumn: BoardColumn = await this.boardColumnRepository.create(board, dto);
    return newBoardColumn.id;
  }
}
