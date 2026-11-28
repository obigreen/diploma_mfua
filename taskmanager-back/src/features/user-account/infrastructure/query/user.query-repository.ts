import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../../domain/user';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { UserViewDto } from '../../api/view-dto/user.view-dto';
import { NotFoundDomainException } from '../../../../exeptions/domain-exceptions';
import { MeViewDto } from '../../api/view-dto/me.view-dto';

export class UserQueryRepository {
  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>
  ) {}

  async findById(id: number, fromArchive: boolean = false): Promise<UserViewDto> {
    const query: SelectQueryBuilder<User> = this.repository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.id = :id', { id });

    if (fromArchive) {
      query.withDeleted().andWhere('user.deleted_at IS NOT NULL');
    }

    const user: User | null = await query.getOne();
    if (!user) {
      throw new NotFoundDomainException('User not found');
    }

    return UserViewDto.mapToView(user);
  }

  async findAll(fromArchive: boolean = false): Promise<UserViewDto[]> {
    const query: SelectQueryBuilder<User> = this.repository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role');

    if (fromArchive) {
      query.withDeleted().andWhere('user.deleted_at IS NOT NULL');
    }

    const users: User[] = await query.getMany();
    return users.map(UserViewDto.mapToView);
  }

  async getUserDetails(id: number): Promise<MeViewDto> {
    // Проверяем существует ли пользователь и возвращаем view-модель
    const user: User = await this.doesExistsUser(id);
    return MeViewDto.mapToView(user);
  }

  async doesExistsUser(id: number): Promise<User> {
    // Проверяем существуем ли пользователь и возвращаем input-модель
    const user: User = await this.repository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.id = :id', { id })
      .getOne();

    if (!user) {
      throw new NotFoundDomainException(`User with id ${id} not found`);
    }
    return user;
  }
}
