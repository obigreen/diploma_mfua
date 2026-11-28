import { Test, TestingModule } from '@nestjs/testing';
import { BoardMemberController } from '../../../src/features/board/api/board-member.controller';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { BoardMemberViewDto } from '../../../src/features/board/api/view-dto/board-member.view-dto';
import { GetBoardMemberQuery } from '../../../src/features/board/application/queries/board-member/get-board-member.useCase';
import {
  BoardMembersSortBy,
  GetBoardMembersWithQueryParams
} from '../../../src/features/board/api/input-dto/board-member/create-board-member.dto';
import { PaginatedViewDto } from '../../../src/core/dto/base.paginated.view-dto';
import { GetAllBoardMembersQuery } from '../../../src/features/board/application/queries/board-member/get-all-board-members.useCase';
import { SortDirection } from '../../../src/core/dto/base.query-params.input-dto';

describe('BoardMemberController', () => {
  let boardMemberController: BoardMemberController;
  let queryBus: QueryBus;

  beforeEach(async () => {
    const mockQueryBus = {
      execute: jest.fn()
    };

    const mockCommandBus = {
      execute: jest.fn()
    };

    const app: TestingModule = await Test.createTestingModule({
      controllers: [BoardMemberController],
      providers: [
        {
          provide: QueryBus,
          useValue: mockQueryBus
        },
        {
          provide: CommandBus,
          useValue: mockCommandBus
        }
      ]
    }).compile();

    boardMemberController = app.get<BoardMemberController>(BoardMemberController);
    queryBus = app.get<QueryBus>(QueryBus);
  });

  describe('getBoardMember', () => {
    it('should return a board member view DTO', async () => {
      const boardId = 1;
      const userId = 2;

      // Мокируем возвращаемое значение для queryBus.execute
      const mockBoardMemberViewDto: BoardMemberViewDto = {
        id: 1,
        boardId: boardId,
        memberId: userId,
        fullName: 'John Doe',
        username: 'johndoe',
        joinedAt: new Date()
      };
      jest.spyOn(queryBus, 'execute').mockResolvedValueOnce(mockBoardMemberViewDto);

      // Вызываем тестируемый метод
      const result = await boardMemberController.getBoardMember(boardId, userId);

      // Проверяем, что queryBus.execute был вызван с правильным Query
      expect(queryBus.execute).toHaveBeenCalledWith(new GetBoardMemberQuery(boardId, userId));

      // Проверяем, что результат соответствует ожиданиям
      expect(result).toEqual(mockBoardMemberViewDto);
    });
  });

  describe('getAllBoardMembers', () => {
    it('should return a paginated list of board members', async () => {
      const boardId = 1;

      const query = new GetBoardMembersWithQueryParams();
      query.pageNumber = 1;
      query.pageSize = 10;
      query.searchFullNameTerm = 'John';
      query.searchUsernameTerm = 'johndoe';
      query.sortBy = BoardMembersSortBy.CreatedAt;
      query.sortDirection = SortDirection.Asc;

      // Мокируем возвращаемое значение для QueryBus.execute
      const mockBoardMembers: PaginatedViewDto<BoardMemberViewDto[]> = {
        items: [
          {
            id: 1,
            boardId,
            memberId: 2,
            fullName: 'John Doe',
            username: 'johndoe',
            joinedAt: new Date()
          },
          {
            id: 2,
            boardId,
            memberId: 3,
            fullName: 'Jane Smith',
            username: 'janesmith',
            joinedAt: new Date()
          }
        ],
        totalCount: 2,
        pagesCount: 1,
        page: 1,
        pageSize: 10
      };
      jest.spyOn(queryBus, 'execute').mockResolvedValueOnce(mockBoardMembers);

      // Вызываем тестируемый метод
      const result = await boardMemberController.getAllBoardMembers(boardId, query);

      // Проверяем, что QueryBus.execute вызван с правильным Query
      expect(queryBus.execute).toHaveBeenCalledWith(new GetAllBoardMembersQuery(boardId, query));

      // Проверяем, что результат соответствует ожидаемому
      expect(result).toEqual(mockBoardMembers);
    });
  });
});
