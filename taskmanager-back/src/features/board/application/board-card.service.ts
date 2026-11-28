import { Injectable } from '@nestjs/common';
import { BoardCard } from '../domain/board-card';
import { BoardCardRepository } from '../infrastructure/board-card.repository';
import { User } from '../../user-account/domain/user';
import { NotFoundDomainException } from '../../../exeptions/domain-exceptions';
import { BoardColumn } from '../domain/board-column';
import { UserService } from '../../user-account/application/user.service';
import { BoardService } from './board.service';
import { UpdateBoardCardDto } from '../api/input-dto/board-card/update-board-card.dto';
import { BoardColumnService } from './board-column.service';

/**
 * Сервис для управления карточками доски.
 */
@Injectable()
export class BoardCardService {
  constructor(
    private readonly boardService: BoardService,
    private readonly userService: UserService,
    private readonly boardColumnService: BoardColumnService,
    private readonly boardCardRepository: BoardCardRepository
  ) {}

  /**
   * Проверяет, имеет ли пользователь доступ к указанной карточке на доске.
   *
   * @param boardId - ID карточки, к которой проверяется доступ.
   * @param userId - ID пользователя, совершающего запрос.
   * @param fromArchive - Флаг, указывающий, следует ли искать карточку в архиве (по умолчанию 'false').
   *
   * @returns Объект, содержащий пользователя ('user') и карточку ('boardCard'), если доступ разрешен.
   * @throws {NotFoundDomainException} Если карточка не найдена.
   * @throws {NotFoundDomainException} Если пользователь не найден.
   * @throws {ForbiddenDomainException} Если у пользователя нет доступа к карточке.
   */
  async validateBoardCardAccess(
    boardId: number,
    userId: number,
    fromArchive: boolean = false
  ): Promise<{ user: User; boardCard: BoardCard }> {
    const boardCard: BoardCard = await this.doesExist(boardId, fromArchive);
    const user: User = await this.userService.doesExist(userId);

    // Проверяем доступ пользователя к доске, на которой находится карточка
    await this.boardService.validateBoardOwnership(boardCard.board_column.board.id, user);

    return { user, boardCard };
  }

  /**
   * Создает новую карточку в указанной колонке доски.
   *
   * @param cardData - Данные для создания карточки.
   * @param boardColumn - Колонка доски.
   * @param user - Пользователь, создающий карточку.
   *
   * @returns Промис, который разрешается объектом 'BoardCard'.
   */
  async createCard(cardData: Partial<BoardCard>, boardColumn: BoardColumn, user: User): Promise<BoardCard> {
    const maxOrderValue: number = await this.boardCardRepository.getMaxOrderInBoardColumn(boardColumn.id);

    const newBoardCard: BoardCard = {
      ...cardData,
      user: user,
      board_column: boardColumn,
      order: maxOrderValue + 1
    } as BoardCard;

    return this.boardCardRepository.save(newBoardCard);
  }

  /**
   * Обновляет данные указанной карточки на доске.
   *
   * @param boardCard - Объект карточки, которую необходимо обновить.
   * @param dto - DTO, содержащий новые данные для обновления карточки.
   *
   * @returns Промис, который разрешается после успешного обновления карточки.
   *
   * @throws {NotFoundDomainException} Если указанная колонка не существует (при передаче 'boardColumnId').
   * @throws {NotFoundDomainException} Если указанный пользователь не существует (при передаче 'userId').
   */
  async updateCard(boardCard: BoardCard, dto: UpdateBoardCardDto): Promise<void> {
    if (dto.boardColumnId) {
      boardCard.board_column = await this.boardColumnService.doesExist(dto.boardColumnId);
    }
    if (dto.userId) {
      boardCard.user = await this.userService.doesExist(dto.userId);
    }
    if (dto.title) {
      boardCard.title = dto.title;
    }
    if (dto.description) {
      boardCard.description = dto.description;
    }
    if (dto.order) {
      boardCard.order = dto.order;
    }
    if (dto.priority) {
      boardCard.priority = dto.priority;
    }
    if (dto.dueDate) {
      boardCard.due_date = dto.dueDate;
    }

    await this.boardCardRepository.save(boardCard);
  }

  /**
   * Проверяет существование пользователя по его идентификатору.
   *
   * @param boardCardId - Идентификатор пользователя.
   * @param fromArchive - Флаг, указывающий, следует ли искать карточку в архиве (по умолчанию 'false').
   *
   * @returns Промис, который разрешается объектом 'User', если пользователь найден.
   * @throws {NotFoundDomainException} Если пользователь с указанным идентификатором не найден.
   */
  async doesExist(boardCardId: number, fromArchive: boolean = false): Promise<BoardCard> {
    const boardCard: BoardCard | null = await this.boardCardRepository.findById(boardCardId, fromArchive);
    if (!boardCard) {
      throw new NotFoundDomainException('Board card not found');
    }

    return boardCard;
  }
}
