import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { User } from '../../../../user-account/domain/user';
import { BoardCard } from '../../../domain/board-card';
import { BoardCardMember } from '../../../domain/board-card-member';
import { CreateBoardCardMemberDto } from '../../../api/input-dto/board-card-member/create-board-card-member.dto';
import { UserService } from '../../../../user-account/application/user.service';
import { BoardMemberService } from '../../board-member.service';
import { BoardCardService } from '../../board-card.service';
import { BoardCardMemberService } from '../../board-card-member.service';
import { BoardActionService } from '../../board-action.service';
import { BoardActionType } from '../../../domain/board-action';

export class CreateBoardCardMemberCommand {
  constructor(
    public readonly dto: CreateBoardCardMemberDto,
    public readonly authUserId: number
  ) {}
}

/**
 * Обработчик команды 'CreateBoardCardMemberCommand', который добавляет пользователя в участники карточки.
 */
@CommandHandler(CreateBoardCardMemberCommand)
export class CreateBoardCardMemberUseCase implements ICommandHandler<CreateBoardCardMemberCommand, number> {
  constructor(
    private readonly userService: UserService,
    private readonly boardMemberService: BoardMemberService,
    private readonly boardCardService: BoardCardService,
    private readonly boardActionService: BoardActionService,
    private readonly boardCardMemberService: BoardCardMemberService
  ) {}

  /**
   * Выполняет обработку команды 'CreateBoardCardMemberCommand' и добавляет пользователя в участники карточки.
   *
   * @param command - Команда 'CreateBoardCardMemberCommand', содержащая идентификаторы карточки, пользователя и инициатора действия.
   * @returns Промис, который разрешается идентификатором созданного участника карточки.
   *
   * @throws {NotFoundDomainException} Если карточка не найдена.
   * @throws {NotFoundDomainException} Если пользователь не найден.
   * @throws {ForbiddenDomainException} Если инициатор не является участником доски, к которой относится карточка.
   * @throws {ForbiddenDomainException} Если добавляемый пользователь не является участником доски.
   * @throws {ConflictDomainException} Если пользователь уже является участником карточки.
   */
  async execute(command: CreateBoardCardMemberCommand): Promise<number> {
    const { dto, authUserId } = command;

    // Проверяем, существует ли карточка
    const boardCard: BoardCard = await this.boardCardService.doesExist(dto.boardCardId);

    // Проверяем, существует ли пользователь
    const user: User = await this.userService.doesExist(dto.userId);

    // Проверяем, существует ли пользователь
    const authUser: User | null = await this.userService.doesExist(authUserId);

    // Проверяем, имеет ли запрашивающий пользователь (authUserId) право добавлять участников в карточку
    await this.boardMemberService.validateBoardMembership(boardCard.board_column.board.id, authUser);

    await this.boardMemberService.validateBoardMembership(boardCard.board_column.board.id, user);

    // Проверяем, является ли уже пользователь участником текущей карточки
    await this.boardCardMemberService.isBoardCardMember(boardCard.id, user.id);

    // Создаем новую карточку
    const newBoardCardMember: BoardCardMember = await this.boardCardMemberService.createBoardCardMember(
      boardCard,
      user
    );

    if (user.id === authUser.id) {
      // Логируем действие, указывающее, что пользователь присоединился к карточке
      await this.boardActionService.createAction(
        boardCard.board_column.board,
        user,
        BoardActionType.SELF_ATTACH_TO_CARD,
        boardCard
      );
    } else {
      // Логируем действие, указывающее, что пользователь прикрепил другого пользователя к карточке
      await this.boardActionService.createAction(
        boardCard.board_column.board,
        authUser,
        BoardActionType.ATTACH_USER_TO_CARD,
        boardCard,
        user
      );
    }
    return newBoardCardMember.id;
  }
}
