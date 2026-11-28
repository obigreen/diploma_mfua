import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InviteLinkViewDto } from '../../../api/view-dto/invite-link.view-dto';
import { BoardService } from '../../board.service';
import { ConfirmationService } from '../../../../../utils/confirmation.service';
import { InviteLinkRepository } from '../../../infrastructure/invite-link.repository';
import { InviteLink } from '../../../domain/invite-link';
import { NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';

export class DeleteInviteLinkCommand {
  constructor(
    public readonly boardId: number,
    public readonly userId: number
  ) {}
}

@CommandHandler(DeleteInviteLinkCommand)
export class DeleteInviteLinkUseCase implements ICommandHandler<DeleteInviteLinkCommand, void> {
  constructor(
    private readonly boardService: BoardService,
    private readonly inviteLinkRepository: InviteLinkRepository
  ) {}

  async execute(command: DeleteInviteLinkCommand): Promise<void> {
    const { boardId, userId } = command;
    // Проверяем, что пользователь и доска существуют, и что пользователь - владелец доски
    const { board } = await this.boardService.validateBoardAccess(userId, boardId);

    // Проверяем, существует ли запись с invite_code для данной доски
    const inviteLink: InviteLink | null = await this.inviteLinkRepository.findByBoardId(board.id);
    if (!inviteLink) {
      throw new NotFoundDomainException('Invite link not found');
    }

    await this.inviteLinkRepository.delete(inviteLink.id);
  }
}
