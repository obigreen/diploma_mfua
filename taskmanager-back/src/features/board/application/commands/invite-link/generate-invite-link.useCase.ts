import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InviteLinkViewDto } from '../../../api/view-dto/invite-link.view-dto';
import { BoardService } from '../../board.service';
import { ConfirmationService } from '../../../../../utils/confirmation.service';
import { InviteLinkRepository } from '../../../infrastructure/invite-link.repository';
import { InviteLink } from '../../../domain/invite-link';

export class GenerateInviteLinkCommand {
  constructor(
    public readonly boardId: number,
    public readonly userId: number
  ) {}
}

@CommandHandler(GenerateInviteLinkCommand)
export class GenerateInviteLinkUseCase implements ICommandHandler<GenerateInviteLinkCommand, InviteLinkViewDto> {
  constructor(
    private readonly boardService: BoardService,
    private readonly confirmationService: ConfirmationService,
    private readonly inviteLinkRepository: InviteLinkRepository
  ) {}

  async execute(command: GenerateInviteLinkCommand): Promise<InviteLinkViewDto> {
    const { boardId, userId } = command;
    // Проверяем, что пользователь и доска существуют, и что пользователь - владелец доски
    const { board } = await this.boardService.validateBoardAccess(userId, boardId);

    // Генерация инвайт-кода для присоединения к доске
    const { inviteCode, expirationDate } = this.confirmationService.generateInviteCode();

    // Проверяем, существует ли запись с invite_code для данной доски
    let inviteLink: InviteLink | null = await this.inviteLinkRepository.findByBoardId(boardId);

    // Если записи с invite_code для данной доски не существует, создаем новую
    if (!inviteLink) {
      inviteLink = new InviteLink();
      inviteLink.board = board;
    }

    // Устанавливаем новые значения для invite_code и expiration_date
    inviteLink.invite_code = inviteCode;
    inviteLink.expiration_date = expirationDate;

    const newInviteLink: InviteLink = await this.inviteLinkRepository.save(inviteLink);
    return { inviteLink: newInviteLink.invite_code };
  }
}
