import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { BoardQueryRepository } from '../../../infrastructure/query/board.query-repository';
import { BoardViewDto } from '../../../api/view-dto/board.view-dto';
import { GetWithQueryParams } from '../../../dto/get-with-query-params.input-dto';
import { User } from '../../../../user-account/domain/user';
import { UserService } from '../../../../user-account/application/user.service';

export class GetAllBoardsQuery {
  constructor(
    public readonly queryDto: GetWithQueryParams,
    public readonly authUserId: number
  ) {}
}

/**
 * Обработчик запроса 'GetAllBoardsQuery', который получает список всех досок.
 * Если передан параметр 'fromArchive', включает в результат архивные доски.
 */
@QueryHandler(GetAllBoardsQuery)
export class GetAllBoardsUseCase implements IQueryHandler<GetAllBoardsQuery, BoardViewDto[]> {
  constructor(
    private readonly boardQueryRepository: BoardQueryRepository,
    private readonly userService: UserService
  ) {}

  /**
   * Выполняет обработку запроса 'GetAllBoardsQuery' и возвращает список всех досок.
   *
   * @param query - Запрос 'GetAllBoardsQuery', содержащий опциональный параметр 'fromArchive'.
   *
   * @returns Промис, который разрешается массивом объектов 'BoardViewDto', содержащих представления досок.
   */
  async execute(query: GetAllBoardsQuery): Promise<BoardViewDto[]> {
    const { queryDto, authUserId } = query;
    const authUser: User = await this.userService.doesExist(authUserId);
    return await this.boardQueryRepository.findAll(authUser, queryDto.onlyMy, queryDto.fromArchive);
  }
}
