import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BoardRepository } from '../../../infrastructure/board.repository';
import { User } from '../../../../user-account/domain/user';
import { UserRepository } from '../../../../user-account/infrastructure/user.repository';
import { InviteLinkRepository } from '../../../infrastructure/invite-link.repository';
import { InviteLink } from '../../../domain/invite-link';
import {
  BadRequestDomainException,
  ConflictDomainException,
  NotFoundDomainException
} from '../../../../../exeptions/domain-exceptions';
import { BoardMember } from '../../../domain/board-member';
import { isExpirationDatePassed } from '../../../../../utils/date-utils';
import { BoardMemberRepository } from '../../../infrastructure/board-member.repository';
import { GenerateInviteLinkDto } from '../../../api/input-dto/invite-link/generate-invite-link.dto';

export class ConfirmInvitationCommand {
  constructor(
    public readonly dto: GenerateInviteLinkDto,
    public readonly userId: number
  ) {}
}

@CommandHandler(ConfirmInvitationCommand)
export class ConfirmInvitationUseCase implements ICommandHandler<ConfirmInvitationCommand, number> {
  constructor(
    private readonly boardRepository: BoardRepository,
    private readonly userRepository: UserRepository,
    private readonly inviteLinkRepository: InviteLinkRepository,
    private readonly boardMemberRepository: BoardMemberRepository
  ) {}

  async execute(command: ConfirmInvitationCommand): Promise<number> {
    const { dto, userId } = command;

    // Проверяем, существует ли пользователь
    const user: User | null = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundDomainException('User not found');
    }

    // Проверяем, существует ли приглашение на доску с таким кодом подтверждения
    const inviteLink: InviteLink | null = await this.inviteLinkRepository.findByInviteCode(dto.inviteCode);
    if (!inviteLink) {
      throw new NotFoundDomainException('Invite code not found');
    }

    // Проверяем, не истёк ли срок действия кода подтверждения
    if (isExpirationDatePassed(inviteLink.expiration_date)) {
      throw new BadRequestDomainException('Invite code verification period has expired');
    }

    // Проверяем, присоединен ли пользователь уже к доске
    const isAlreadyInvited: BoardMember | null = await this.boardMemberRepository.findByBoardIdAndUserId(
      inviteLink.board.id,
      userId
    );
    if (isAlreadyInvited) {
      throw new ConflictDomainException('User is already a member of this board');
    }

    // Присоединяем пользователя к доске
    const boardMember: BoardMember = new BoardMember();
    boardMember.user = user;
    boardMember.board = inviteLink.board;
    boardMember.joined_at = new Date();
    await this.boardMemberRepository.create(boardMember);

    return boardMember.board.id;
  }
}
