import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BoardRepository } from '../../../infrastructure/board.repository';
import { Board } from '../../../domain/board';
import { ConflictDomainException, NotFoundDomainException } from '../../../../../exeptions/domain-exceptions';
import { User } from '../../../../user-account/domain/user';
import { UserRepository } from '../../../../user-account/infrastructure/user.repository';
import { BoardMemberRepository } from '../../../infrastructure/board-member.repository';
import { BoardMember } from '../../../domain/board-member';
import { CreateBoardMemberDto } from '../../../api/input-dto/board-member/create-board-member.dto';
import { BoardMemberService } from '../../board-member.service';

export class CreateBoardMemberCommand {
  constructor(public readonly dto: CreateBoardMemberDto) {}
}

@CommandHandler(CreateBoardMemberCommand)
export class CreateBoardMemberUseCase implements ICommandHandler<CreateBoardMemberCommand, number> {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly boardRepository: BoardRepository,
    private readonly boardMemberService: BoardMemberService,
    private readonly boardMemberRepository: BoardMemberRepository
  ) {}

  async execute(command: CreateBoardMemberCommand): Promise<number> {
    const { boardId, userId } = command.dto;

    // Проверяем, существует ли доска
    const board: Board | null = await this.boardRepository.findById(boardId);
    if (!board) {
      throw new NotFoundDomainException('Board not found');
    }

    // Проверяем, существует ли пользователь
    const user: User | null = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundDomainException('User not found');
    }

    // Проверяем, что пользователь является участником доски
    const boardMember: BoardMember | null = await this.boardMemberRepository.findByBoardIdAndUserId(boardId, userId);
    if (boardMember) {
      throw new ConflictDomainException('User is already a member of this board');
    }

    const newBoardMember: BoardMember = new BoardMember();
    newBoardMember.user = user;
    newBoardMember.board = board;
    newBoardMember.joined_at = new Date();

    const createdBoardMember: BoardMember = await this.boardMemberService.createBoardMember(user, board);
    return createdBoardMember.id;
  }
}
