import { Test, TestingModule } from '@nestjs/testing';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { BoardColumnController } from '../../../src/features/board/api/board-column.controller';
import { BoardColumnViewDto } from '../../../src/features/board/api/view-dto/board-column.view-dto';
import { GetBoardColumnsForSpecificBoardQuery } from '../../../src/features/board/application/queries/board-column/get-board-columns-for-specific-board.useCase';
import { CreateBoardColumnDto } from '../../../src/features/board/api/input-dto/board-column/create-board-column.dto';
import { GetBoardColumnQuery } from '../../../src/features/board/application/queries/board-column/get-board-column.useCase';
import { CreateBoardColumnCommand } from '../../../src/features/board/application/commands/board-column/create-board-column.useCase';
import { PartialUpdateBoardColumnDto } from '../../../src/features/board/api/input-dto/board-column/partial-update-board-column.dto';
import { UpdateBoardColumnCommand } from '../../../src/features/board/application/commands/board-column/update-board-column.useCase';
import { CustomRequest } from '../../../src/features/user-account/interfaces/custom-request.interface';
import { ArchiveBoardColumnCommand } from '../../../src/features/board/application/commands/board-column/archive-board-column-use.case';
import { RestoreBoardColumnCommand } from '../../../src/features/board/application/commands/board-column/restore-board-column-use.case';
import { DeleteBoardColumnCommand } from '../../../src/features/board/application/commands/board-column/delete-board-column-use.case';

describe('BoardColumnController', () => {
  let boardColumnController: BoardColumnController;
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
      controllers: [BoardColumnController],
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

    boardColumnController = app.get<BoardColumnController>(BoardColumnController);
    queryBus = app.get<QueryBus>(QueryBus);
    commandBus = app.get<CommandBus>(CommandBus);
  });

  describe('getColumnsForASpecificBoard', () => {
    it('should return a list of active columns', async () => {
      const mockResponse = [
        {
          id: 1,
          boarderId: 1,
          title: 'Column 1',
          description: 'Description for column 1',
          order: 1,
          createdAt: new Date().toISOString()
        }
      ];

      const fromArchive = false; // или true, если проверяем архивные доски

      // Мокируем выполнение queryBus с флагом fromArchive
      jest.spyOn(queryBus, 'execute').mockResolvedValueOnce(mockResponse);

      // Вызываем контроллер с параметром fromArchive
      const result: BoardColumnViewDto = await boardColumnController.getColumnsForASpecificBoard(1, { fromArchive });

      // Проверяем, что queryBus.execute был вызван с правильным запросом
      expect(queryBus.execute).toHaveBeenCalledWith(new GetBoardColumnsForSpecificBoardQuery(1, { fromArchive }));
      expect(result).toEqual(mockResponse);
    });

    it('should return a list of boards from archive', async () => {
      const mockResponse = [
        {
          id: 1,
          boardId: 1,
          title: 'Column 1',
          description: 'Description for column 1',
          order: 1,
          createdAt: new Date().toISOString()
        }
      ];

      const fromArchive = true; // или true, если проверяем архивные доски

      // Мокируем выполнение queryBus с флагом fromArchive
      jest.spyOn(queryBus, 'execute').mockResolvedValueOnce(mockResponse);

      // Вызываем контроллер с параметром fromArchive
      const result = await boardColumnController.getColumnsForASpecificBoard(1, { fromArchive });

      // Проверяем, что queryBus.execute был вызван с правильным запросом
      expect(queryBus.execute).toHaveBeenCalledWith(new GetBoardColumnsForSpecificBoardQuery(1, { fromArchive }));
      expect(result).toEqual(mockResponse);
    });
  });

  describe('createColumn', () => {
    it('should create a column and return its view DTO', async () => {
      const boardId = 1;
      const createdColumnId = 4;

      const createColumnDto = {
        boardId: boardId,
        title: 'Test Column',
        description: 'Test Description'
      };

      // Ожидаемое значение для возврата доски
      const mockBoardColumnViewDto: BoardColumnViewDto = {
        id: createdColumnId,
        boardId: boardId,
        title: 'Test Column',
        description: 'Test Description',
        order: 1,
        createdAt: new Date()
      };

      // Мокируем выполнение команды создания
      jest.spyOn(commandBus, 'execute').mockResolvedValueOnce(createdColumnId);

      // Мокируем выполнение запроса для получения созданной доски
      jest.spyOn(queryBus, 'execute').mockResolvedValueOnce(mockBoardColumnViewDto);

      // Выполняем метод контроллера
      const result: BoardColumnViewDto = await boardColumnController.createColumn(createColumnDto);

      // Проверяем, что `CommandBus` вызван с правильной командой
      expect(commandBus.execute).toHaveBeenCalledWith(new CreateBoardColumnCommand(createColumnDto));

      // Проверяем, что `QueryBus` вызван с правильным запросом
      expect(queryBus.execute).toHaveBeenCalledWith(new GetBoardColumnQuery(createdColumnId));

      // Проверяем результат
      expect(result).toEqual(mockBoardColumnViewDto);
    });
  });

  describe('updateColumn', () => {
    it('should update a column and execute the command with correct parameters', async () => {
      const columnId = 1;
      const updateBoardColumnDto: PartialUpdateBoardColumnDto = {
        boardId: 5,
        title: 'Updated Title',
        description: 'Updated Description'
      } as PartialUpdateBoardColumnDto;

      // Мокируем выполнение команды обновления
      jest.spyOn(commandBus, 'execute').mockResolvedValueOnce(undefined);

      // Выполняем метод контроллера
      await boardColumnController.updateColumn(columnId, updateBoardColumnDto);

      // Проверяем, что CommandBus был вызван с правильной командой
      expect(commandBus.execute).toHaveBeenCalledWith(new UpdateBoardColumnCommand(columnId, updateBoardColumnDto));
    });

    it('should throw an error if CommandBus fails', async () => {
      const columnId = 1;
      const updateBoardColumnDto: PartialUpdateBoardColumnDto = {
        boardId: 5,
        title: 'Updated Title',
        description: 'Updated Description'
      } as PartialUpdateBoardColumnDto;

      // Мокируем ошибку выполнения команды
      jest.spyOn(commandBus, 'execute').mockRejectedValueOnce(new Error('CommandBus failed'));

      // Ожидаем, что метод выбросит ошибку
      await expect(
        boardColumnController.updateColumn(columnId, updateBoardColumnDto)
      ).rejects.toThrowError('CommandBus failed');
    });
  });

  describe('archiveColumn', () => {
    it('should archive a column', async () => {
      const columnId = 1;
      const userId = 2;

      jest.spyOn(commandBus, 'execute').mockResolvedValueOnce(undefined);

      // Выполняем метод архивации колонки
      await boardColumnController.archiveColumn(columnId, { user: { userId } } as CustomRequest);

      // Проверяем, что CommandBus был вызван с правильной командой для архивации
      expect(commandBus.execute).toHaveBeenCalledWith(new ArchiveBoardColumnCommand(columnId, userId));
    });

    it('should throw an error if CommandBus fails', async () => {
      const columnId = 1;
      const userId = 2;

      jest.spyOn(commandBus, 'execute').mockRejectedValueOnce(new Error('CommandBus failed'));

      await expect(
        boardColumnController.archiveColumn(columnId, { user: { userId } } as CustomRequest)
      ).rejects.toThrowError('CommandBus failed');
    });
  });

  describe('restoreColumn', () => {
    it('should restore a column', async () => {
      const columnId = 1;
      const userId = 2;

      jest.spyOn(commandBus, 'execute').mockResolvedValueOnce(undefined);

      // Выполняем метод восстановления колонки
      await boardColumnController.restoreColumn(columnId, { user: { userId } } as CustomRequest);

      // Проверяем, что CommandBus был вызван с правильной командой для восстановления
      expect(commandBus.execute).toHaveBeenCalledWith(new RestoreBoardColumnCommand(columnId, userId));
    });

    it('should throw an error if CommandBus fails', async () => {
      const columnId = 1;
      const userId = 2;

      jest.spyOn(commandBus, 'execute').mockRejectedValueOnce(new Error('CommandBus failed'));

      await expect(
        boardColumnController.restoreColumn(columnId, { user: { userId } } as CustomRequest)
      ).rejects.toThrowError('CommandBus failed');
    });
  });

  describe('deleteColumn', () => {
    it('should delete a column by its ID', async () => {
      const columnId = 1;
      const userId = 2;

      // Мокируем успешное выполнение команды
      jest.spyOn(commandBus, 'execute').mockResolvedValueOnce(undefined);

      // Вызываем метод контроллера
      await boardColumnController.deleteColumn(columnId, { user: { userId } } as CustomRequest);

      // Проверяем, что CommandBus был вызван с правильной командой для удаления
      expect(commandBus.execute).toHaveBeenCalledWith(new DeleteBoardColumnCommand(columnId, userId));
    });

    it('should throw an error if CommandBus fails', async () => {
      const columnId = 1;
      const userId = 2;

      // Мокируем ошибку выполнения команды
      jest.spyOn(commandBus, 'execute').mockRejectedValueOnce(new Error('CommandBus failed'));

      await expect(
        boardColumnController.deleteColumn(columnId, { user: { userId } } as CustomRequest)
      ).rejects.toThrowError('CommandBus failed');
    });
  });
});
