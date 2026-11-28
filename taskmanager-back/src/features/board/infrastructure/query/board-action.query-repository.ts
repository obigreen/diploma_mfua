import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { BoardAction } from '../../domain/board-action';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { BoardActionViewDto } from '../../api/view-dto/board-action.view-dto';

/**
 * Репозиторий для маппинга действий на доске.
 * Отвечает за преобразование данных из базы в представление.
 */
@Injectable()
export class BoardActionQueryRepository {
  constructor(
    @InjectRepository(BoardAction)
    private readonly repository: Repository<BoardAction>,
  ) {}

  /**
   * Получает все действия, связанные с указанной доской, с возможностью фильтрации.
   *
   * @param boardId - Идентификатор доски, для которой запрашиваются действия.
   * @param actionType - (Необязательно) Тип действия для фильтрации (например, 'CREATE_CARD', 'MOVE_CARD').
   *
   * @returns Промис, который разрешается массивом объектов 'BoardActionViewDto', содержащих информацию о действиях.
   */
  async findAllByBoard(boardId: number, actionType?: string): Promise<BoardActionViewDto[]> {
    const query: SelectQueryBuilder<BoardAction> = this.repository
      .createQueryBuilder('board_action')
      .leftJoinAndSelect('board_action.user', 'user')
      .leftJoinAndSelect('board_action.targetUser', 'targetUser')
      .leftJoinAndSelect('board_action.board', 'board')
      .leftJoinAndSelect('board_action.board_card', 'board_card')
      .where('board.id = :boardId', { boardId });

    if (actionType) {
      query.andWhere('board_action.actionType = :actionType', { actionType });
    }

    query.orderBy('board_action.created_at', 'DESC');

    const boardActions: BoardAction[] = await query.getMany();
    return boardActions.map(BoardActionViewDto.mapToView);
  }
}
