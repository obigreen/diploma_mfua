import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { User } from '../../../../user-account/domain/user';
import { UserRepository } from '../../../../user-account/infrastructure/user.repository';
import { ForbiddenDomainException, NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';
import { BoardCardComment } from '../../../domain/board-card-comment';
import { BoardCardCommentRepository } from '../../../infrastructure/board-card-comment.repository';
import { UpdateBoardCardCommentDto } from '../../../api/input-dto/board-card-comment/update-board-card-comment.dto';

export class UpdateBoardCardCommentCommand {
  constructor(
    public readonly id: number,
    public readonly dto: UpdateBoardCardCommentDto,
    public readonly authUserId: number
  ) {}
}

@CommandHandler(UpdateBoardCardCommentCommand)
export class UpdateBoardCardCommentUseCase implements ICommandHandler<UpdateBoardCardCommentCommand, void> {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly boardCardCommentRepository: BoardCardCommentRepository
  ) {}

  async execute(command: UpdateBoardCardCommentCommand): Promise<void> {
    const { id, dto, authUserId } = command;

    // Проверяем, существует ли комментарий
    const boardCardComment: BoardCardComment | null = await this.boardCardCommentRepository.findById(id);
    if (!boardCardComment) {
      throw new NotFoundDomainException('Comment not found');
    }

    // Проверяем, существует ли пользователь
    const user: User | null = await this.userRepository.findById(authUserId);
    if (!user) {
      throw new NotFoundDomainException('User not found');
    }

    // Проверяем, является ли пользователь создалем комментария
    if (boardCardComment.user.id !== user.id) {
      throw new ForbiddenDomainException('Only creator of comment can update it');
    }

    // Обновляем данные комментария
    await this.boardCardCommentRepository.update(boardCardComment.id, dto.text);
  }
}
