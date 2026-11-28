import { InjectRepository } from '@nestjs/typeorm';
import { NotFoundDomainException } from '../../../../exeptions/domain-exceptions';
import { Repository } from 'typeorm';
import { BoardCardMember } from '../../domain/board-card-member';
import { BoardCardMemberViewDto } from '../../api/view-dto/board-card-member.view-dto';

export class BoardCardMemberQueryRepository {
  constructor(
    @InjectRepository(BoardCardMember)
    private readonly repository: Repository<BoardCardMember>
  ) {}

  async findById(boardCardMemberId: number): Promise<BoardCardMemberViewDto> {
    const boardCardMember: BoardCardMember | null = await this.repository
      .createQueryBuilder('board_card_member')
      .leftJoinAndSelect('board_card_member.board_card', 'board_card')
      .leftJoinAndSelect('board_card_member.user', 'user')
      .where('board_card_member.id = :boardCardMemberId', { boardCardMemberId })
      .getOne();

    if (!boardCardMember) {
      throw new NotFoundDomainException('Board card member not found');
    }

    return BoardCardMemberViewDto.mapToView(boardCardMember);
  }

  async findAllForASpecificBoard(boardId: number): Promise<BoardCardMemberViewDto[]> {
    const boardCardMembers: BoardCardMember[] = await this.repository
      .createQueryBuilder('board_card_member')
      .leftJoinAndSelect('board_card_member.board_card', 'board_card')
      .leftJoinAndSelect('board_card.board_column', 'board_column')
      .leftJoinAndSelect('board_column.board', 'board')
      .leftJoinAndSelect('board_card_member.user', 'user')
      .where('board.id = :boardId', { boardId })
      .getMany();

    return boardCardMembers.map(BoardCardMemberViewDto.mapToView);
  }
}
