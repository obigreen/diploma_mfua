import { InjectRepository } from '@nestjs/typeorm';
import {IsNull, Not, Repository, SelectQueryBuilder} from 'typeorm';
import { BoardColumn } from '../../domain/board-column';
import { NotFoundDomainException } from '../../../../exeptions/domain-exceptions';
import { BoardColumnViewDto } from '../../api/view-dto/board-column.view-dto';

export class BoardColumnQueryRepository {
  constructor(
    @InjectRepository(BoardColumn)
    private readonly repository: Repository<BoardColumn>
  ) {}

  async findById(id: number, fromArchive: boolean = false): Promise<BoardColumnViewDto> {
    const query = this.repository
      .createQueryBuilder('board_column')
      .leftJoinAndSelect('board_column.board', 'board')
      .where('board_column.id = :id', { id });

    if (fromArchive) {
      query.withDeleted().andWhere('board_column.deleted_at IS NOT NULL');
    }

    const boardColumn: BoardColumn | null = await query.getOne();
    if (!boardColumn) {
      throw new NotFoundDomainException(`Board column with id ${id} not found`);
    }

    return BoardColumnViewDto.mapToView(boardColumn);
  }

  async findAll(boardId: number, onlyArchived: boolean = false): Promise<BoardColumnViewDto[]> {
    const query: SelectQueryBuilder<BoardColumn> = this.repository
      .createQueryBuilder('board_column')
      .leftJoinAndSelect('board_column.board', 'board')
      .where('board.id = :boardId', { boardId });

    if (onlyArchived) {
      query.withDeleted().andWhere('board_column.deleted_at IS NOT NULL');
    }

    const boardColumns: BoardColumn[] = await query.getMany();
    return boardColumns.map(BoardColumnViewDto.mapToView);
  }
}
