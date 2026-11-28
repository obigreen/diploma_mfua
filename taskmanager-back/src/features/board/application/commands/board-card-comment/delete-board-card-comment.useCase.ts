import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { User } from '../../../../user-account/domain/user';
import { UserRepository } from '../../../../user-account/infrastructure/user.repository';
import { ForbiddenDomainException, NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';
import { BoardCardCommentRepository } from '../../../infrastructure/board-card-comment.repository';
import { BoardCardComment } from '../../../domain/board-card-comment';
import { RoleType } from '../../../../user-account/domain/role';

export class DeleteBoardCardCommentCommand {
  constructor(
    public readonly id: number,
    public readonly authUserId: number
  ) {}
}

@CommandHandler(DeleteBoardCardCommentCommand)
export class DeleteBoardCardCommentUseCase implements ICommandHandler<DeleteBoardCardCommentCommand, void> {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly boardCardCommentRepository: BoardCardCommentRepository
  ) {}

  async execute(command: DeleteBoardCardCommentCommand): Promise<void> {
    const { id, authUserId } = command;

    // Проверяем, существует ли пользователь
    const boardCardComment: BoardCardComment | null = await this.boardCardCommentRepository.findById(id);
    if (!boardCardComment) {
      throw new NotFoundDomainException('Comment not found');
    }

    // Проверяем, существует ли пользователь
    const authUser: User | null = await this.userRepository.findById(authUserId);
    if (!authUser) {
      throw new NotFoundDomainException('User not found');
    }

    // Проверяем права доступа (только автор комментария или SUPER_ADMIN)
    if (boardCardComment.user.id !== authUserId && authUser.role.name !== RoleType.SUPER_ADMIN) {
      throw new ForbiddenDomainException('Only the author of the comment or a SUPER_ADMIN can delete it');
    }

    // Удаляем комментарий
    await this.boardCardCommentRepository.delete(id);
  }
}
