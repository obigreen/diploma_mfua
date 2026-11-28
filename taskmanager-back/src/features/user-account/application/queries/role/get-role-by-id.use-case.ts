import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { RoleViewDto } from '../../../api/view-dto/role.view-dto';
import { RoleQueryRepository } from '../../../infrastructure/query/role.query-repository';
import { GetUserByIdQuery } from '../user/get-user-by-id.use-case';

export class GetRoleByIdQuery {
  constructor(public readonly id: number) {}
}

@QueryHandler(GetRoleByIdQuery)
export class GetRoleByIdUseCase implements IQueryHandler<GetUserByIdQuery, RoleViewDto> {
  constructor(private readonly userQueryRepository: RoleQueryRepository) {}

  async execute(query: GetRoleByIdQuery): Promise<RoleViewDto> {
    return await this.userQueryRepository.findById(query.id);
  }
}
