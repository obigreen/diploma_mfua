import { CreateBoardDto } from '../../../api/input-dto/board/create-board.dto';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Board } from '../../../domain/board';
import { BoardService } from '../../board.service';
import { User } from '../../../../user-account/domain/user';
import { UserService } from '../../../../user-account/application/user.service';
import { BoardMemberService } from '../../board-member.service';

/**
 * Команда для создания новой доски.
 *
 * @param dto - DTO с данными для создания доски.
 * @param userId - Идентификатор пользователя, создающего доску.
 */
export class CreateBoardCommand {
  constructor(
    public readonly dto: CreateBoardDto,
    public readonly userId: number
  ) {}
}

/**
 * Обработчик команды 'CreateBoardCommand', выполняющий создание новой доски.
 */
@CommandHandler(CreateBoardCommand)
export class CreateBoardUseCase implements ICommandHandler<CreateBoardCommand, number> {
  constructor(
    private readonly boardService: BoardService,
    private readonly userService: UserService,
    private readonly boardMemberService: BoardMemberService
  ) {}

  /**
   * Выполняет создание новой доски.
   *
   * @param command - Команда 'CreateBoardCommand', содержащая данные для создания доски.
   *
   * @returns Промис, который разрешается идентификатором созданной доски.
   * @throws {NotFoundDomainException}, если пользователь не найден.
   */
  async execute(command: CreateBoardCommand): Promise<number> {
    const user: User = await this.userService.doesExist(command.userId);
    const newBoard: Board = await this.boardService.createBoard(command.dto, user);

    // Создаем участника доски
    await this.boardMemberService.createBoardMember(user, newBoard);
    return newBoard.id;
  }
}
