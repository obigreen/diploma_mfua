import { Test, TestingModule } from '@nestjs/testing';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { BoardController } from '../../../src/features/board/api/board.controller';
import { BoardViewDto } from '../../../src/features/board/api/view-dto/board.view-dto';
import { GetBoardQuery } from '../../../src/features/board/application/queries/board/get-board.useCase';
import { CreateBoardDto } from '../../../src/features/board/api/input-dto/board/create-board.dto';
import { CustomRequest } from '../../../src/features/user-account/interfaces/custom-request.interface';
import { CreateBoardCommand } from '../../../src/features/board/application/commands/board/create-board.useCase';
import { PartialUpdateBoardDto } from '../../../src/features/board/api/input-dto/board/partial-update-board.dto';
import { UpdateBoardCommand } from '../../../src/features/board/application/commands/board/update-board.useCase';
import { RestoreBoardCommand } from '../../../src/features/board/application/commands/board/restore-board-use.case';
import { DeleteBoardCommand } from '../../../src/features/board/application/commands/board/delete-board-use.case';
import { GetAllBoardsQuery } from '../../../src/features/board/application/queries/board/get-all-boards.useCase';
import { ArchiveBoardCommand } from '../../../src/features/board/application/commands/board/archive-board-use.case';

describe('BoardController', () => {
  let boardController: BoardController;
  let queryBus: QueryBus;
  let commandBus: CommandBus;

  beforeEach(async () => {
    const mockQueryBus = {
      execute: jest.fn()
    };

    const mockCommandBus = {
      execute: jest.fn()
    };

    const app: TestingModule = await Test.createTestingModule({
      controllers: [BoardController],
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

    boardController = app.get<BoardController>(BoardController);
    queryBus = app.get<QueryBus>(QueryBus);
    commandBus = app.get<CommandBus>(CommandBus);
  });

  describe('getBoard', () => {
    it('should return a board view DTO', async () => {
      const boardId = 1;

      // Мокируем возвращаемое значение для queryBus.execute
      const mockBoardViewDto: BoardViewDto = {
        id: 1,
        ownerId: 2,
        title: 'title',
        description: 'description',
        isPrivate: true,
        createdAt: new Date()
      };
      jest.spyOn(queryBus, 'execute').mockResolvedValueOnce(mockBoardViewDto);

      // Вызываем тестируемый метод
      const result = await boardController.getBoardById(boardId);

      // Проверяем, что queryBus.execute был вызван с правильным Query
      expect(queryBus.execute).toHaveBeenCalledWith(new GetBoardQuery(boardId));

      // Проверяем, что результат соответствует ожиданиям
      expect(result).toEqual(mockBoardViewDto);
    });

    it('should throw an error if QueryBus fails', async () => {
      const boardId = 1;

      // Мокируем выброс ошибки QueryBus
      jest.spyOn(queryBus, 'execute').mockRejectedValueOnce(new Error('QueryBus failed'));

      // Проверяем, что метод выбрасывает ошибку
      await expect(boardController.getBoardById(boardId)).rejects.toThrowError('QueryBus failed');

      // Проверяем, что queryBus.execute был вызван с правильным Query
      expect(queryBus.execute).toHaveBeenCalledWith(new GetBoardQuery(boardId));
    });
  });

  describe('getAllBoards', () => {
    it('should return a list of active boards', async () => {
      const mockResponse = [
        {
          id: 1,
          ownerId: 1,
          title: 'board one',
          description: 'description for board 1',
          status: 'active',
          isPrivate: false,
          createdAt: new Date().toISOString()
        }
      ];

      const fromArchive = false; // или true, если проверяем архивные доски

      // Мокируем выполнение queryBus с флагом fromArchive
      jest.spyOn(queryBus, 'execute').mockResolvedValueOnce(mockResponse);

      // Вызываем контроллер с параметром fromArchive
      const result = await boardController.getAllBoards({ fromArchive });

      // Проверяем, что queryBus.execute был вызван с правильным запросом
      expect(queryBus.execute).toHaveBeenCalledWith(new GetAllBoardsQuery({ fromArchive }));
      expect(result).toEqual(mockResponse);
    });

    it('should return a list of boards from archive', async () => {
      const mockResponse = [
        {
          id: 1,
          ownerId: 1,
          title: 'board one',
          description: 'description for board 1',
          status: 'active',
          isPrivate: false,
          createdAt: new Date().toISOString()
        }
      ];

      const fromArchive = true; // или true, если проверяем архивные доски

      // Мокируем выполнение queryBus с флагом fromArchive
      jest.spyOn(queryBus, 'execute').mockResolvedValueOnce(mockResponse);

      // Вызываем контроллер с параметром fromArchive
      const result = await boardController.getAllBoards({ fromArchive });

      // Проверяем, что queryBus.execute был вызван с правильным запросом
      expect(queryBus.execute).toHaveBeenCalledWith(new GetAllBoardsQuery({ fromArchive }));
      expect(result).toEqual(mockResponse);
    });
  });

  describe('createBoard', () => {
    it('should create a board and return its view DTO', async () => {
      const createBoardDto: CreateBoardDto = {
        title: 'Test Board',
        description: 'Test Description',
        isPrivate: false
      };

      const userId = 1;
      const createdBoardId = 42;

      // Ожидаемое значение для возврата доски
      const mockBoardViewDto: BoardViewDto = {
        id: createdBoardId,
        ownerId: userId,
        title: 'Test Board',
        description: 'Test Description',
        isPrivate: false,
        createdAt: new Date()
      };

      // Мокируем выполнение команды создания
      jest.spyOn(commandBus, 'execute').mockResolvedValueOnce(createdBoardId);

      // Мокируем выполнение запроса для получения созданной доски
      jest.spyOn(queryBus, 'execute').mockResolvedValueOnce(mockBoardViewDto);

      // Выполняем метод контроллера
      const result = await boardController.createBoard(createBoardDto, { user: { userId } } as CustomRequest);

      // Проверяем, что `CommandBus` вызван с правильной командой
      expect(commandBus.execute).toHaveBeenCalledWith(new CreateBoardCommand(createBoardDto, userId));

      // Проверяем, что `QueryBus` вызван с правильным запросом
      expect(queryBus.execute).toHaveBeenCalledWith(new GetBoardQuery(createdBoardId));

      // Проверяем результат
      expect(result).toEqual(mockBoardViewDto);
    });
  });

  describe('updateBoard', () => {
    it('should update a board and execute the command with correct parameters', async () => {
      const boardId = 1;
      const userId = 2; // Идентификатор пользователя из `req.user`
      const updateBoardDto: PartialUpdateBoardDto = {
        title: 'Updated Title',
        description: 'Updated Description',
        isPrivate: true
      } as PartialUpdateBoardDto;

      // Мокируем выполнение команды обновления
      jest.spyOn(commandBus, 'execute').mockResolvedValueOnce(undefined);

      // Выполняем метод контроллера
      await boardController.updateBoard(boardId, updateBoardDto, { user: { userId } } as CustomRequest);

      // Проверяем, что `CommandBus` вызван с правильной командой
      expect(commandBus.execute).toHaveBeenCalledWith(new UpdateBoardCommand(boardId, userId, updateBoardDto));
    });

    it('should throw an error if CommandBus fails', async () => {
      const boardId = 1;
      const userId = 2;
      const updateBoardDto: PartialUpdateBoardDto = {
        title: 'Updated Title',
        description: 'Updated Description',
        isPrivate: true
      } as PartialUpdateBoardDto;

      // Мокируем ошибку выполнения команды
      jest.spyOn(commandBus, 'execute').mockRejectedValueOnce(new Error('CommandBus failed'));

      // Ожидаем, что метод выбросит ошибку
      await expect(
        boardController.updateBoard(boardId, updateBoardDto, { user: { userId } } as CustomRequest)
      ).rejects.toThrowError('CommandBus failed');
    });
  });

  describe('archiveBoard', () => {
    it('should archive a board', async () => {
      const boardId = 1;
      const userId = 2;

      jest.spyOn(commandBus, 'execute').mockResolvedValueOnce(undefined);

      await boardController.archiveBoard(boardId, { user: { userId } } as CustomRequest);

      expect(commandBus.execute).toHaveBeenCalledWith(new ArchiveBoardCommand(boardId, userId));
    });

    it('should throw an error if CommandBus fails', async () => {
      const boardId = 1;
      const userId = 2;

      jest.spyOn(commandBus, 'execute').mockRejectedValueOnce(new Error('CommandBus failed'));

      await expect(boardController.archiveBoard(boardId, { user: { userId } } as CustomRequest)).rejects.toThrowError(
        'CommandBus failed'
      );
    });
  });

  describe('restoreBoard', () => {
    it('should restore a board', async () => {
      const boardId = 1;
      const userId = 2;

      jest.spyOn(commandBus, 'execute').mockResolvedValueOnce(undefined);

      await boardController.restoreBoard(boardId, { user: { userId } } as CustomRequest);

      expect(commandBus.execute).toHaveBeenCalledWith(new RestoreBoardCommand(boardId, userId));
    });

    it('should throw an error if CommandBus fails', async () => {
      const boardId = 1;
      const userId = 2;

      jest.spyOn(commandBus, 'execute').mockRejectedValueOnce(new Error('CommandBus failed'));

      await expect(boardController.restoreBoard(boardId, { user: { userId } } as CustomRequest)).rejects.toThrowError(
        'CommandBus failed'
      );
    });
  });

  describe('deleteBoard', () => {
    it('should delete a board by its ID', async () => {
      const boardId = 1;
      const userId = 2;

      // Мокируем успешное выполнение команды
      jest.spyOn(commandBus, 'execute').mockResolvedValueOnce(undefined);

      // Вызываем метод контроллера
      await boardController.deleteBoard(boardId, { user: { userId } } as CustomRequest);

      // Проверяем, что `CommandBus` был вызван с правильными параметрами
      expect(commandBus.execute).toHaveBeenCalledWith(new DeleteBoardCommand(boardId, userId));
    });

    it('should throw an error if CommandBus fails', async () => {
      const boardId = 1;
      const userId = 2;

      // Мокируем ошибку выполнения команды
      jest.spyOn(commandBus, 'execute').mockRejectedValueOnce(new Error('CommandBus failed'));

      // Ожидаем, что метод контроллера выбросит ошибку
      await expect(boardController.deleteBoard(boardId, { user: { userId } } as CustomRequest)).rejects.toThrowError(
        'CommandBus failed'
      );
    });
  });
});
