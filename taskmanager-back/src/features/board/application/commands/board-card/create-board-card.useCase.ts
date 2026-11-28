import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { User } from '../../../../user-account/domain/user';
import { CreateBoardCardDto } from '../../../api/input-dto/board-card/create-board-card.dto';
import { BoardColumn } from '../../../domain/board-column';
import { BoardCard } from '../../../domain/board-card';
import { RoleType } from '../../../../user-account/domain/role';
import { BoardCardService } from '../../board-card.service';
import { BoardColumnService } from '../../board-column.service';
import { UserService } from '../../../../user-account/application/user.service';
import { BoardMemberService } from '../../board-member.service';
import { BoardActionType } from '../../../domain/board-action';
import { BoardActionService } from '../../board-action.service';

export class CreateBoardCardCommand {
  constructor(
    public readonly dto: CreateBoardCardDto,
    public readonly userId: number
  ) {}
}

/**
 * Обработчик команды 'CreateBoardCardCommand', который создаёт новую карточку в колонке на доске.
 */
@CommandHandler(CreateBoardCardCommand)
export class CreateBoardCardUseCase implements ICommandHandler<CreateBoardCardCommand, number> {
  constructor(
    private readonly boardColumnService: BoardColumnService,
    private readonly userService: UserService,
    private readonly boardCardService: BoardCardService,
    private readonly boardMemberService: BoardMemberService,
    private readonly boardActionService: BoardActionService,
  ) {}


  /**
   * Выполняет обработку команды 'CreateBoardCardCommand' и создаёт карточку.
   *
   * @param command - Команда 'CreateBoardCardCommand', содержащая данные для создания карточки и идентификатор пользователя.
   * @returns Промис, который разрешается идентификатором созданной карточки.
   *
   * @throws {NotFoundDomainException} Если колонка или пользователь не найдены.
   * @throws {ForbiddenDomainException} Если пользователь не является владельцем доски и не состоит в ней.
   */
  async execute(command: CreateBoardCardCommand): Promise<number> {
    const { dto, userId } = command;

    // Проверяем, существует ли колонка
    const boardColumn: BoardColumn = await this.boardColumnService.doesExist(dto.boardColumnId);

    // Проверяем, существует ли пользователь
    const user: User | null = await this.userService.doesExist(userId);

    // Если пользователь не SUPER_ADMIN и не владелец доски, то проверяем является ли он участником доски
    if (user.role.name !== RoleType.SUPER_ADMIN && boardColumn.board.user.id !== user.id) {
      await this.boardMemberService.validateBoardMembership(boardColumn.board.id, user);
    }

    // Создаем новую карточку
    const newBoardCard: BoardCard = await this.boardCardService.createCard(dto, boardColumn, user);

    // Логируем действие, указывающее, что карточка на доске была создана
    await this.boardActionService.createAction(boardColumn.board, user, BoardActionType.CREATE_CARD, newBoardCard);
    return newBoardCard.id;
  }
}
