import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { RoleViewDto } from '../../../api/view-dto/role.view-dto';
import { RoleQueryRepository } from '../../../infrastructure/query/role.query-repository';

export class GetAllRolesQuery {}
@QueryHandler(GetAllRolesQuery)
export class GetAllRolesUseCase implements IQueryHandler<GetAllRolesQuery, RoleViewDto[]> {
  constructor(private readonly roleQueryRepository: RoleQueryRepository) {}

  async execute(): Promise<RoleViewDto[]> {
    return await this.roleQueryRepository.findAll();
  }
}
