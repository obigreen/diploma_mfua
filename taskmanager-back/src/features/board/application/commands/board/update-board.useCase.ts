import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BoardService } from '../../board.service';
import { UpdateBoardDto } from '../../../api/input-dto/board/update-board.dto';

export class UpdateBoardCommand {
  constructor(
    public readonly boardId: number,
    public readonly userId: number,
    public readonly dto: UpdateBoardDto
  ) {}
}

/**
 * Обработчик команды 'UpdateBoardCommand', который обновляет данные указанной доски.
 */
@CommandHandler(UpdateBoardCommand)
export class UpdateBoardUseCase implements ICommandHandler<UpdateBoardCommand, void> {
  constructor(private readonly boardService: BoardService) {}

  /**
   * Выполняет обновление данных указанной доски.
   *
   * @param command - Команда 'UpdateBoardCommand', содержащая идентификаторы доски, пользователя и данные для обновления.
   *
   * @returns Промис, который разрешается 'void' после успешного обновления.
   * @throws {NotFoundDomainException} Если доска не найдена.
   * @throws {ForbiddenDomainException} Если пользователь не является владельцем доски.
   * @throws {NotFoundDomainException} Если новый владелец доски (при передаче 'ownerId') не найден.
   * @throws {BadRequestDomainException} Если новый владелец имеет неподходящую роль.
   */
  async execute(command: UpdateBoardCommand): Promise<void> {
    const { boardId, userId, dto } = command;

    // Проверяем, что пользователь и доска существуют, и что пользователь - владелец доски
    const { board } = await this.boardService.validateBoardAccess(userId, boardId);
    await this.boardService.updateBoard(board, dto);
  }
}
