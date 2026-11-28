import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { UserQueryRepository } from '../../../infrastructure/query/user.query-repository';
import { MeViewDto } from '../../../api/view-dto/me.view-dto';

export class GetUserDetailsQuery {
  constructor(public readonly userId: number) {}
}

@QueryHandler(GetUserDetailsQuery)
export class GetUserDetailsUseCase implements IQueryHandler<GetUserDetailsQuery> {
  constructor(private readonly userQueryRepository: UserQueryRepository) {}

  async execute(query: GetUserDetailsQuery): Promise<MeViewDto> {
    const { userId } = query;
    // Находим пользователя по id и возвращаем view-модель
    return await this.userQueryRepository.getUserDetails(userId);
  }
}
