import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BoardCardComment } from '../../domain/board-card-comment';
import { NotFoundDomainException } from '../../../../exeptions/domain-exceptions';
import { BoardCardCommentViewDto } from '../../api/view-dto/board-card-comment.view-dto';

export class BoardCardCommentQueryRepository {
  constructor(
    @InjectRepository(BoardCardComment)
    private readonly repository: Repository<BoardCardComment>
  ) {}

  async findById(boardCardCommentId: number): Promise<BoardCardCommentViewDto> {
    const boardCardComment: BoardCardComment | null = await this.repository
      .createQueryBuilder('board_card_comment')
      .leftJoinAndSelect('board_card_comment.board_card', 'board_card')
      .leftJoinAndSelect('board_card_comment.user', 'user')
      .where('board_card_comment.id = :boardCardCommentId', { boardCardCommentId })
      .getOne();

    if (!boardCardComment) {
      throw new NotFoundDomainException('Board card comment is not found');
    }

    return BoardCardCommentViewDto.mapToView(boardCardComment);
  }

  async findAllForASpecificCard(boardId: number): Promise<BoardCardCommentViewDto[]> {
    const boardCardMembers: BoardCardComment[] = await this.repository
      .createQueryBuilder('board_card_comment')
      .leftJoinAndSelect('board_card_comment.board_card', 'board_card')
      .leftJoinAndSelect('board_card.board_column', 'board_column')
      .leftJoinAndSelect('board_card_comment.user', 'user')
      .where('board_column.board_id = :boardId', { boardId })
      .getMany();

    return boardCardMembers.map(BoardCardCommentViewDto.mapToView);
  }
}
