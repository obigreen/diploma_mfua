import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BoardRepository } from '../../../infrastructure/board.repository';
import { BoardService } from '../../board.service';
import { Board } from '../../../domain/board';

export class ArchiveBoardCommand {
  constructor(
    public readonly boardId: number,
    public readonly userId: number
  ) {}
}

/**
 * Обработчик команды 'ArchiveBoardCommand', который архивирует указанную доску.
 */
@CommandHandler(ArchiveBoardCommand)
export class ArchiveBoardUseCase implements ICommandHandler<ArchiveBoardCommand, number> {
  constructor(
    private readonly boardService: BoardService,
    private readonly boardRepository: BoardRepository
  ) {}

  /**
   * Выполняет обработку команды 'ArchiveBoardCommand' и архивирует доску.
   *
   * @param command - Команда 'ArchiveBoardCommand', содержащая идентификаторы доски и пользователя.
   *
   * @returns Промис, который разрешается идентификатором архивированной доски.
   * @throws {NotFoundDomainException} Если доска не найдена.
   * @throws {ForbiddenDomainException} Если пользователь не является владельцем доски.
   */
  async execute(command: ArchiveBoardCommand): Promise<number> {
    const { boardId, userId } = command;

    // Проверяем, что пользователь и доска существуют, и что пользователь - владелец доски
    const { board } = await this.boardService.validateBoardAccess(userId, boardId);

    // Если существует и принадлежит пользователю, который пытается ее архивировать, то архивируем доску
    board.deleted_at = new Date();
    const archivedBoard: Board = (await this.boardRepository.deleteOrArchive(board.id, board, true)) as Board;
    return archivedBoard.id;
  }
}
