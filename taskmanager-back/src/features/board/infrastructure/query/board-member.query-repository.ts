import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BoardMember } from '../../domain/board-member';
import { BoardMemberViewDto } from '../../api/view-dto/board-member.view-dto';

export class BoardMemberQueryRepository {
  constructor(
    @InjectRepository(BoardMember)
    private readonly repository: Repository<BoardMember>
  ) {}

  async findAll(boardId: number): Promise<BoardMemberViewDto[]> {
    const boardMembers: BoardMember[] = await this.repository
      .createQueryBuilder('board_member')
      .leftJoinAndSelect('board_member.user', 'user')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('board_member.board', 'board')
      .andWhere('board_member.board_id = :boardId', { boardId })
      .getMany();

    return boardMembers.map(BoardMemberViewDto.mapToView);
  }

  async findByBoardIdAndUserId(boardId: number, userId: number): Promise<BoardMemberViewDto> {
    const boardMember: BoardMember = await this.repository
      .createQueryBuilder('board_member')
      .leftJoinAndSelect('board_member.user', 'user')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('board_member.board', 'board')
      .where('board_member.board_id = :boardId', { boardId })
      .andWhere('board_member.user_id = :userId', { userId })
      .getOne();

    return BoardMemberViewDto.mapToView(boardMember);
  }

  async findById(id: number): Promise<BoardMemberViewDto> {
    const boardMember: BoardMember = await this.repository
      .createQueryBuilder('board_member')
      .leftJoinAndSelect('board_member.user', 'user')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('board_member.board', 'board')
      .where('board_member.id = :id', { id })
      .getOne();

    return BoardMemberViewDto.mapToView(boardMember);
  }
}
