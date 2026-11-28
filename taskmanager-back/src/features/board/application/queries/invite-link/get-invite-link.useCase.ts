import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InviteLinkViewDto } from '../../../api/view-dto/invite-link.view-dto';
import { BoardService } from '../../board.service';
import { ConfirmationService } from '../../../../../utils/confirmation.service';
import { InviteLinkRepository } from '../../../infrastructure/invite-link.repository';
import { InviteLink } from '../../../domain/invite-link';
import { isExpirationDatePassed } from '../../../../../utils/date-utils';
import { BadRequestDomainException, NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';

export class GetInviteLinkQuery {
  constructor(
    public readonly boardId: number,
    public readonly userId: number
  ) {}
}

@QueryHandler(GetInviteLinkQuery)
export class GetInviteLinkUseCase implements IQueryHandler<GetInviteLinkQuery, InviteLinkViewDto> {
  constructor(
    private readonly boardService: BoardService,
    private readonly confirmationService: ConfirmationService,
    private readonly inviteLinkRepository: InviteLinkRepository
  ) {}

  async execute(command: GetInviteLinkQuery): Promise<InviteLinkViewDto> {
    const { boardId, userId } = command;
    // Проверяем, что пользователь и доска существуют, и что пользователь - владелец доски
    const { board } = await this.boardService.validateBoardAccess(userId, boardId);

    // Находим инвайт-ссылку
    const inviteLink: InviteLink | null = await this.inviteLinkRepository.findByBoardId(board.id);
    if (!inviteLink) {
      throw new NotFoundDomainException('Invite link not found');
    }

    // Проверяем, не истёк ли срок действия кода подтверждения
    if (isExpirationDatePassed(inviteLink.expiration_date)) {
      throw new BadRequestDomainException('Invite code verification period has expired');
    }

    return { inviteLink: inviteLink.invite_code };
  }
}
