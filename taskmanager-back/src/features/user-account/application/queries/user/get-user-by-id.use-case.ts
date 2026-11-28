import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { UserQueryRepository } from '../../../infrastructure/query/user.query-repository';
import { UserViewDto } from '../../../api/view-dto/user.view-dto';

export class GetUserByIdQuery {
  constructor(
    public readonly id: number,
    public readonly fromArchive: boolean = false
  ) {}
}

@QueryHandler(GetUserByIdQuery)
export class GetUserByIdUseCase implements IQueryHandler<GetUserByIdQuery> {
  constructor(private readonly userQueryRepository: UserQueryRepository) {}

  async execute(query: GetUserByIdQuery): Promise<UserViewDto> {
    return await this.userQueryRepository.findById(query.id, query.fromArchive);
  }
}
