import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BoardRepository } from '../../../infrastructure/board.repository';
import { BoardService } from '../../board.service';
import { Board } from '../../../domain/board';

export class RestoreBoardCommand {
  constructor(
    public readonly boardId: number,
    public readonly userId: number
  ) {}
}

/**
 * Обработчик команды 'RestoreBoardCommand', который восстанавливает ранее удалённую (заархивированную) доску.
 */
@CommandHandler(RestoreBoardCommand)
export class RestoreBoardUseCase implements ICommandHandler<RestoreBoardCommand, number> {
  constructor(
    private readonly boardService: BoardService,
    private readonly boardRepository: BoardRepository
  ) {}

  /**
   * Выполняет обработку команды 'RestoreBoardCommand' и восстанавливает доску.
   *
   * @param command - Команда 'RestoreBoardCommand', содержащая идентификаторы доски и пользователя.
   *
   * @returns Промис, который разрешается идентификатором восстановленной доски.
   * @throws {NotFoundDomainException} Если доска не найдена.
   * @throws {ForbiddenDomainException} Если пользователь не является владельцем доски.
   */
  async execute(command: RestoreBoardCommand): Promise<number> {
    const { boardId, userId } = command;

    // Проверяем, что пользователь и доска существуют, и что пользователь - владелец доски
    const { board } = await this.boardService.validateBoardAccess(userId, boardId, true);

    // Если существует и принадлежит пользователю, который пытается ее удалить, то удаляем доску
    board.deleted_at = null;
    const restoredBoard: Board = (await this.boardRepository.save(board)) as Board;
    return restoredBoard.id;
  }
}
