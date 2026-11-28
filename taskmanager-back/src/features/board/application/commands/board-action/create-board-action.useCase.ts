import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BoardActionService } from '../../board-action.service';
import { CreateBoardActionDto } from '../../../api/input-dto/board-action/create-board-action.dto';
import { UserService } from '../../../../user-account/application/user.service';
import { BoardService } from '../../board.service';
import { Board } from '../../../domain/board';
import { User } from '../../../../user-account/domain/user';

export class CreateBoardActionCommand {
  constructor(public readonly dto: CreateBoardActionDto) {}
}

/**
 * Обработчик команды 'CreateBoardCommand', выполняющий создание новой доски.
 */
@CommandHandler(CreateBoardActionCommand)
export class CreateBoardActionUseCase implements ICommandHandler<CreateBoardActionCommand, void> {
  constructor(
    private readonly boardActionService: BoardActionService,
    private readonly userService: UserService,
    private readonly boardService: BoardService
  ) {}

  async execute(command: CreateBoardActionCommand): Promise<void> {
    const { boardId, userId, actionType } = command.dto;
    const board: Board = await this.boardService.doesExist(boardId);
    const user: User = await this.userService.doesExist(userId);
    await this.boardActionService.createAction(board, user, actionType);
  }
}
