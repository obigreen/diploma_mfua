import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { UserQueryRepository } from '../../../infrastructure/query/user.query-repository';
import { UserViewDto } from '../../../api/view-dto/user.view-dto';
import { GetWithQueryParams } from '../../../../board/dto/get-with-query-params.input-dto';
import { GetAllBoardsQuery } from '../../../../board/application/queries/board/get-all-boards.useCase';

export class GetAllUsersQuery {
  constructor(public readonly queryDto: GetWithQueryParams) {}
}

@QueryHandler(GetAllUsersQuery)
export class GetAllUsersUseCase implements IQueryHandler<GetAllUsersQuery> {
  constructor(private readonly userQueryRepository: UserQueryRepository) {}

  async execute(query: GetAllBoardsQuery): Promise<UserViewDto[]> {
    const { queryDto } = query;
    return await this.userQueryRepository.findAll(queryDto.fromArchive);
  }
}
