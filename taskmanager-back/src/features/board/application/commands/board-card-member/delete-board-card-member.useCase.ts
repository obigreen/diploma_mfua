import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { User } from '../../../../user-account/domain/user';
import { BoardCard } from '../../../domain/board-card';
import { BoardCardMember } from '../../../domain/board-card-member';
import { BoardCardMemberRepository } from '../../../infrastructure/board-card-member.repository';
import { UserService } from '../../../../user-account/application/user.service';
import { BoardCardService } from '../../board-card.service';
import { BoardCardMemberService } from '../../board-card-member.service';
import { BoardMemberService } from '../../board-member.service';
import { BoardActionType } from '../../../domain/board-action';
import { BoardActionService } from '../../board-action.service';

export class DeleteBoardCardMemberCommand {
  constructor(
    public readonly boardCardId: number,
    public readonly userId: number,
    public readonly authUserId: number
  ) {}
}

@CommandHandler(DeleteBoardCardMemberCommand)
export class DeleteBoardCardMemberUseCase implements ICommandHandler<DeleteBoardCardMemberCommand, void> {
  constructor(
    private readonly userService: UserService,
    private readonly boardMemberService: BoardMemberService,
    private readonly boardCardService: BoardCardService,
    private readonly boardCardMemberRepository: BoardCardMemberRepository,
    private readonly boardCardMemberService: BoardCardMemberService,
    private readonly boardActionService: BoardActionService
  ) {}

  async execute(command: DeleteBoardCardMemberCommand): Promise<void> {
    const { boardCardId, userId, authUserId } = command;

    // Проверяем, существует ли карточка
    const boardCard: BoardCard = await this.boardCardService.doesExist(boardCardId);

    // Проверяем, существует ли пользователь
    const user: User = await this.userService.doesExist(userId);

    // Проверяем, существует ли пользователь
    const authUser: User | null = await this.userService.doesExist(authUserId);

    // Проверяем, имеет ли запрашивающий пользователь (authUserId) доступ к удалению
    await this.boardMemberService.validateBoardMembership(boardCard.board_column.board.id, authUser);

    // Проверяем, является ли пользователь участником карточки
    const boardCardMember: BoardCardMember | null = await this.boardCardMemberService.doesExist(boardCard.id, user.id);

    // Открепляем пользователя от карточки (но в истории он сохраняется)
    await this.boardCardMemberRepository.softDelete(boardCardMember.id);
    if (user.id === authUser.id) {
      // Логируем действие, указывающее, что пользователь открепился от карточки
      await this.boardActionService.createAction(
        boardCard.board_column.board,
        user,
        BoardActionType.SELF_REMOVE_FROM_CARD,
        boardCard
      );
    } else {
      // Логируем действие, указывающее, что пользователь открепил другого пользователя от карточки
      await this.boardActionService.createAction(
        boardCard.board_column.board,
        authUser,
        BoardActionType.REMOVE_USER_FROM_CARD,
        boardCard,
        user
      );
    }
  }
}
