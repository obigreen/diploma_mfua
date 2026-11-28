import { Injectable } from '@nestjs/common';
import { BoardRepository } from '../infrastructure/board.repository';
import {
  BadRequestDomainException,
  ConflictDomainException,
  ForbiddenDomainException,
  NotFoundDomainException
} from '../../../exeptions/domain-exceptions';
import { Board } from '../domain/board';
import { User } from '../../user-account/domain/user';
import { RoleType } from '../../user-account/domain/role';
import { CreateBoardDto } from '../api/input-dto/board/create-board.dto';
import { UserService } from '../../user-account/application/user.service';
import { UpdateBoardDto } from '../api/input-dto/board/update-board.dto';

/**
 * Сервис для управления досками.
 */
@Injectable()
export class BoardService {
  constructor(
    private readonly boardRepository: BoardRepository,
    private readonly userService: UserService
  ) {}

  /**
   * Создает новую доску.
   *
   * @param createBoardDto - Данные для создания доски.
   * @param user - Объект пользователя, создающего доску.
   *
   * @returns Промис, который разрешается объектом 'Board', если создание прошло успешно.
   * @throws {ConflictDomainException}, если 'project_name' уже существует.
   */
  async createBoard(createBoardDto: CreateBoardDto, user: User): Promise<Board> {
    const board: Board = new Board();
    board.title = createBoardDto.title;
    board.description = createBoardDto.description ?? null;
    board.user = user;

    return await this.boardRepository.save(board);
  }

  /**
   * Обновляет данные указанной доски.
   *
   * @param board - Объект доски, который нужно обновить.
   * @param updateBoardDto - DTO, содержащий новые данные для обновления доски.
   *
   * @returns Промис, который разрешается обновленным объектом 'Board'.
   * @throws {NotFoundDomainException} Если новый владелец доски (при передаче 'ownerId') не найден.
   * @throws {BadRequestDomainException} Если новый владелец имеет неподходящую роль.
   */
  async updateBoard(board: Board, updateBoardDto: UpdateBoardDto): Promise<void> {
    if (updateBoardDto.title) {
      board.title = updateBoardDto.title;
    }
    board.description = updateBoardDto.description ?? null;

    // Если нужно изменить владельца доски
    if (updateBoardDto.ownerId) {
      // Проверяем, существует ли пользователь с переданным id
      const newOwner: User = await this.userService.doesExist(updateBoardDto.ownerId);

      // Проверяем, имеет ли пользователь допустимую роль для владельца доски
      if (newOwner.role.name === RoleType.USER) {
        throw new BadRequestDomainException('A user with role "USER" cannot be assigned as a board owner');
      }

      // Если да, то назначаем владельцем доски нового пользователя
      board.user = newOwner;
    }

    await this.boardRepository.save(board);
  }

  /**
   * Проверяет, является ли пользователь владельцем указанной доски.
   * Если пользователь не является супер-администратором и не является владельцем доски, выбрасывает исключение.
   *
   * @param boardId - Идентификатор доски.
   * @param user - Объект пользователя, чей доступ проверяется.
   * @param fromArchive - Флаг, указывающий, следует ли искать доску в архиве (по умолчанию 'false').
   *
   * @throws {ForbiddenDomainException} Если пользователь не является супер-администратором и не является владельцем доски.
   */
  async validateBoardOwnership(boardId: number, user: User, fromArchive: boolean = false): Promise<void> {
    if (user.role.name !== RoleType.SUPER_ADMIN) {
      const hasAccess: boolean = await this.boardRepository.isBoardOwner(boardId, user.id, fromArchive);
      if (!hasAccess) {
        throw new ForbiddenDomainException('Only the board owner can perform this action.');
      }
    }
  }

  /**
   * Проверяет существование пользователя и доски, а также валидирует, является ли пользователь владельцем доски.
   *
   * @param userId - Идентификатор пользователя.
   * @param boardId - Идентификатор доски.
   * @param fromArchive - Флаг, указывающий, следует ли искать доску в архиве (по умолчанию 'false').
   * @returns Объект, содержащий пользователя ('user') и доску ('board').
   *
   * @throws {NotFoundDomainException} Если пользователь или доска не найдены.
   * @throws {ForbiddenDomainException} Если пользователь не является супер-администратором и не является владельцем доски.
   */
  async validateBoardAccess(
    userId: number,
    boardId: number,
    fromArchive: boolean = false
  ): Promise<{ user: User; board: Board }> {
    const user: User | null = await this.userService.doesExist(userId);
    const board: Board | null = await this.doesExist(boardId, fromArchive);

    // Проверяем является ли пользователь владельцем доски
    await this.validateBoardOwnership(board.id, user, fromArchive);

    return { user, board };
  }

  /**
   * Проверяет существование доски по ее идентификатору.
   *
   * @param boardId - Идентификатор доски.
   * @param fromArchive - Флаг, указывающий, следует ли искать карточку в архиве (по умолчанию 'false').
   *
   * @returns Промис, который разрешается объектом 'Board', если доска найдена.
   * @throws {NotFoundDomainException} Если доска с указанным идентификатором не найдена.
   */
  async doesExist(boardId: number, fromArchive: boolean = false): Promise<Board> {
    const board: Board | null = await this.boardRepository.findById(boardId, fromArchive);
    if (!board) {
      throw new NotFoundDomainException('Board not found');
    }

    return board;
  }
}
