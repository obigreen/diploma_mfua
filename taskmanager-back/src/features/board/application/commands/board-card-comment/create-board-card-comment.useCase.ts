import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { User } from '../../../../user-account/domain/user';
import { UserRepository } from '../../../../user-account/infrastructure/user.repository';
import { ForbiddenDomainException, NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';
import { BoardCardRepository } from '../../../infrastructure/board-card.repository';
import { BoardCard } from '../../../domain/board-card';
import { CreateBoardCardCommentDto } from '../../../api/input-dto/board-card-comment/create-board-card-comment.dto';
import { BoardCardComment } from '../../../domain/board-card-comment';
import { BoardCardCommentRepository } from '../../../infrastructure/board-card-comment.repository';
import { BoardColumnRepository } from '../../../infrastructure/board-column.repository';
import { BoardMemberRepository } from '../../../infrastructure/board-member.repository';
import { BoardMember } from '../../../domain/board-member';
import { RoleType } from '../../../../user-account/domain/role';

export class CreateBoardCardCommentCommand {
  constructor(
    public readonly dto: CreateBoardCardCommentDto,
    public readonly authUserId: number
  ) {}
}

@CommandHandler(CreateBoardCardCommentCommand)
export class CreateBoardCardCommentUseCase implements ICommandHandler<CreateBoardCardCommentCommand, number> {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly boardMemberRepository: BoardMemberRepository,
    private readonly boardColumnRepository: BoardColumnRepository,
    private readonly boardCardRepository: BoardCardRepository,
    private readonly boardCardCommentRepository: BoardCardCommentRepository
  ) {}

  async execute(command: CreateBoardCardCommentCommand): Promise<number> {
    const { dto, authUserId } = command;

    // Проверяем, существует ли карточка
    const boardCard: BoardCard | null = await this.boardCardRepository.findById(dto.boardCardId);
    if (!boardCard) {
      throw new NotFoundDomainException('Board card not found');
    }

    // Проверяем, существует ли пользователь
    const authUser: User | null = await this.userRepository.findById(authUserId);
    if (!authUser) {
      throw new NotFoundDomainException('Authenticated not found');
    }

    // Проверяем, есть ли у пользователя доступ к доске
    const boardMember: BoardMember = await this.boardMemberRepository.findByBoardIdAndUserId(
      boardCard.board_column.board.id,
      authUserId
    );
    if (!boardMember && authUser.role.name !== RoleType.SUPER_ADMIN) {
      throw new ForbiddenDomainException(
        'Only board members or a SUPER_ADMIN have permission to create comments for this board card'
      );
    }

    // Если все условия прошли, то создаем комментарий
    const boardCardComment: BoardCardComment = new BoardCardComment();
    boardCardComment.board_card = boardCard;
    boardCardComment.user = authUser;
    boardCardComment.text = dto.text;

    // Создаем новый комментарий и возвращаем его id
    const newBoardCardComment: BoardCardComment = await this.boardCardCommentRepository.create(boardCardComment);
    return newBoardCardComment.id;
  }
}
