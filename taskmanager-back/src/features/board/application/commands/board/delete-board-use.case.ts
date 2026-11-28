import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BoardRepository } from '../../../infrastructure/board.repository';
import { BoardService } from '../../board.service';

export class DeleteBoardCommand {
  constructor(
    public readonly boardId: number,
    public readonly userId: number
  ) {}
}

/**
 * Обработчик команды 'DeleteBoardCommand', который удаляет указанную доску.
 */
@CommandHandler(DeleteBoardCommand)
export class DeleteBoardUseCase implements ICommandHandler<DeleteBoardCommand, void> {
  constructor(
    private readonly boardService: BoardService,
    private readonly boardRepository: BoardRepository
  ) {}

  /**
   * Выполняет обработку команды 'DeleteBoardCommand' и удаляет доску.
   *
   * @param command - Команда 'DeleteBoardCommand', содержащая идентификаторы доски и пользователя.
   *
   * @returns Промис, который разрешается 'void' после успешного удаления.
   * @throws {NotFoundDomainException} Если доска не найдена.
   * @throws {ForbiddenDomainException} Если пользователь не является владельцем доски.
   */
  async execute(command: DeleteBoardCommand): Promise<void> {
    const { boardId, userId } = command;

    // Проверяем, что пользователь и доска существуют, и что пользователь - владелец доски
    const { board } = await this.boardService.validateBoardAccess(userId, boardId, true);

    // Если существует и принадлежит пользователю, который пытается ее удалить, то удаляем доску
    await this.boardRepository.deleteOrArchive(board.id);
  }
}
