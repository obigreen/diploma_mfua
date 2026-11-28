import { InjectRepository } from '@nestjs/typeorm';
import { Board } from '../../domain/board';
import { NotFoundDomainException } from '../../../../exeptions/domain-exceptions';
import { BoardViewDto } from '../../api/view-dto/board.view-dto';
import { Brackets, Repository, SelectQueryBuilder } from 'typeorm';
import { RoleType } from '../../../user-account/domain/role';
import { User } from '../../../user-account/domain/user';

/**
 * Репозиторий для маппинга данных досок.
 * Отвечает за преобразование данных из базы в представление.
 */
export class BoardQueryRepository {
  constructor(
    @InjectRepository(Board)
    private readonly repository: Repository<Board>
  ) {}

  /**
   * Находит доску по ее идентификатору и возвращает представление в формате 'BoardViewDto'.
   * Если 'fromArchive = true', ищет доску среди архивных записей.
   *
   * @param id - Идентификатор доски.
   * @param fromArchive - Флаг, указывающий, следует ли искать доску в архиве (по умолчанию 'false').
   *
   * @returns Промис, который разрешается объектом 'BoardViewDto', содержащим представление доски.
   * @throws {NotFoundDomainException} Если доска с указанным 'id' не найдена.
   */
  async findById(id: number, fromArchive: boolean = false): Promise<BoardViewDto> {
    const query: SelectQueryBuilder<Board> = this.repository
      .createQueryBuilder('board')
      .leftJoinAndSelect('board.user', 'user')
      .where('board.id = :id', { id });

    if (fromArchive) {
      query.withDeleted().andWhere('board.deleted_at IS NOT NULL');
    }

    const board: Board | null = await query.getOne();
    if (!board) {
      throw new NotFoundDomainException(`Board with id ${id} not found`);
    }

    return BoardViewDto.mapToView(board);
  }

  /**
   * Возвращает список досок в формате 'BoardViewDto' в зависимости от роли пользователя и переданных флагов.
   *
   * - Если 'fromArchive' = true, возвращаются только архивные доски (удалённые).
   * - Если 'onlyMy' = true и пользователь не является SUPER_ADMIN, возвращаются только доски,
   *   в которых пользователь является создателем или участником.
   * - Если пользователь SUPER_ADMIN и 'onlyMy' = false, возвращаются все доски (включая чужие).
   *
   * @param user - Пользователь, запрашивающий доски.
   * @param onlyMy - Вернуть только доски пользователя (созданные или с его участием). По умолчанию false.
   * @param fromArchive - Вернуть архивные (удалённые) доски. По умолчанию false.
   * @returns Промис, разрешающийся массивом объектов 'BoardViewDto'.
   */
  async findAll(user: User, onlyMy: boolean = false, fromArchive: boolean = false): Promise<BoardViewDto[]> {
    const query: SelectQueryBuilder<Board> = this.repository
      .createQueryBuilder('board')
      .leftJoinAndSelect('board.user', 'owner')
      .leftJoinAndSelect('board.board_members', 'board_member')
      .leftJoinAndSelect('board_member.user', 'member');

    if (fromArchive) {
      query.withDeleted().andWhere('board.deleted_at IS NOT NULL');
    }
    if (onlyMy && user.role.name !== RoleType.SUPER_ADMIN) {
      query.andWhere(
        new Brackets(qb => {
          qb.where('owner.id = :userId') // пользователь — создатель
            .orWhere('member.id = :userId'); // или участник
        }),
        { userId: user.id }
      );
    }

    const boards: Board[] = await query.getMany();
    return boards.map(BoardViewDto.mapToView);
  }
}
