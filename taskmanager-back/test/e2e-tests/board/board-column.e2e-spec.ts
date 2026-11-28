import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../../../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { Board } from '../../../src/features/board/domain/board';
import { User } from '../../../src/features/user-account/domain/user';
import { Role, RoleType } from '../../../src/features/user-account/domain/role';
import { createBoard, createColumn, createRole, createUser, generateAccessToken } from '../../helpers/board.helper';
import { BoardColumn } from '../../../src/features/board/domain/board-column';

describe('BoardColumnController (e2e)', () => {
  let app: INestApplication;
  let boardRepository: Repository<Board>;
  let boardColumnRepository: Repository<BoardColumn>;
  let userRepository: Repository<User>;
  let roleRepository: Repository<Role>;
  let accessTokenForSuperAdmin: string;
  let accessTokenForAdmin: string;
  let accessTokenForUser: string;
  let user: User;
  let superAdmin: User;
  let admin: User;
  let createdBoard: Board;

  beforeAll(async (): Promise<void> => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule]
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true, stopAtFirstError: true }));
    await app.init();

    // Получаем репозиторий для работы с тестовой базой
    boardRepository = moduleFixture.get<Repository<Board>>(getRepositoryToken(Board));
    boardColumnRepository = moduleFixture.get<Repository<BoardColumn>>(getRepositoryToken(BoardColumn));
    userRepository = moduleFixture.get<Repository<User>>(getRepositoryToken(User));
    roleRepository = moduleFixture.get<Repository<Role>>(getRepositoryToken(Role));
  });

  afterAll(async (): Promise<void> => {
    await app.close();
  });

  beforeEach(async (): Promise<void> => {
    // Очищаем данные в таблице перед каждым тестом
    await boardRepository.query(`TRUNCATE TABLE "board" RESTART IDENTITY CASCADE;`);
    await boardColumnRepository.query(`TRUNCATE TABLE "board_column" RESTART IDENTITY CASCADE;`);
    await roleRepository.query(`TRUNCATE TABLE "role" RESTART IDENTITY CASCADE;`);
    await userRepository.query(`TRUNCATE TABLE "user" RESTART IDENTITY CASCADE;`);

    // Создаем роли
    const roleForUser = await createRole(roleRepository, RoleType.USER, 'пользователь');
    const roleForAdmin = await createRole(roleRepository, RoleType.ADMIN, 'администратор');
    const roleForSuperAdmin = await createRole(roleRepository, RoleType.SUPER_ADMIN, 'главный администратор');

    // Создаем пользователей
    user = await createUser(
      userRepository,
      'John',
      'Doe',
      'test_user',
      'test_user@example.com',
      'hashed_password',
      roleForUser
    );
    admin = await createUser(
      userRepository,
      'John',
      'Doe',
      'test_admin',
      'test_admin@example.com',
      'hashed_password',
      roleForAdmin
    );
    superAdmin = await createUser(
      userRepository,
      'John',
      'Doe',
      'test_super-admin',
      'test_super-admin@example.com',
      'hashed_password',
      roleForSuperAdmin
    );

    // Генерируем токены
    accessTokenForAdmin = generateAccessToken(admin.id, admin.username, admin.role.name);
    accessTokenForUser = generateAccessToken(user.id, user.username, user.role.name);
    accessTokenForSuperAdmin = generateAccessToken(superAdmin.id, superAdmin.username, superAdmin.role.name);

    // Создаем доску
    createdBoard = await createBoard(boardRepository, 'Test board', 'Test board description', admin);
  });

  describe('getAllColumns (GET /board-columns)', () => {
    it('should return a list of board-columns', async (): Promise<void> => {
      // Создаем колонки для доски
      const boardColumnsData = Array.from({ length: 5 }, (_, i) => ({
        board: createdBoard,
        title: `column ${i + 1}`,
        order: i + 1
      }));

      // Сохраняем колонки
      await Promise.all(boardColumnsData.map(boardColumnData => boardColumnRepository.save(boardColumnData)));

      // Делаем запрос для получения всех колонок для доски
      const response = await request(app.getHttpServer())
        .get(`/board-columns/board/${createdBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      // Проверяем структуру ответа
      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(Number),
            title: expect.any(String),
            boardId: createdBoard.id
          })
        ])
      );

      // Проверяем, что количество колонок совпадает
      expect(response.body.length).toBe(boardColumnsData.length);
    });
  });

  describe('createBoard (POST /board-columns)', () => {
    let createColumnDto = null;

    beforeEach(async (): Promise<void> => {
      createColumnDto = {
        boardId: createdBoard.id,
        title: 'Test column'
      };
    });

    it('should create a new column', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/board-columns')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createColumnDto)
        .expect(201);

      expect(response.body).toMatchObject({
        boardId: 1,
        title: 'Test column'
      });

      const boardColumns: BoardColumn[] = await boardColumnRepository.find();
      expect(boardColumns.length).toBe(1);
      expect(boardColumns[0].title).toBe('Test column');
    });

    it('should return 400 if title is too short (less than 1 character)', async (): Promise<void> => {
      const createColumnDto = {
        boardId: createdBoard.id,
        title: ''
      };

      await request(app.getHttpServer())
        .post('/board-columns')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createColumnDto)
        .expect(400);
    });

    it('should return 400 if title is too long (more than 50 characters)', async (): Promise<void> => {
      const createColumnDto = {
        boardId: createdBoard.id,
        title: 'A very long title that exceeds the maximum length of fifty characters'
      };

      await request(app.getHttpServer())
        .post('/board-columns')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createColumnDto)
        .expect(400);
    });

    it('should create a column when all data is valid', async (): Promise<void> => {
      const createColumnDto = {
        boardId: createdBoard.id,
        title: 'Valid Title'
      };

      const response = await request(app.getHttpServer())
        .post('/board-columns')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createColumnDto)
        .expect(201);

      expect(response.body).toMatchObject({
        boardId: 1,
        title: 'Valid Title'
      });
    });

    it('should create a column with no optional fields', async (): Promise<void> => {
      const createColumnDto = {
        boardId: createdBoard.id,
        title: 'Column without optional fields'
      };

      const response = await request(app.getHttpServer())
        .post('/board-columns')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createColumnDto)
        .expect(201);

      expect(response.body).toMatchObject({
        boardId: 1,
        title: 'Column without optional fields',
        order: 1
      });
    });

    it('should return 401 error code', async (): Promise<void> => {
      await request(app.getHttpServer()).post('/board-columns').send(createColumnDto).expect(401);
    });

    it('should return 403 error code', async (): Promise<void> => {
      await request(app.getHttpServer())
        .post('/board-columns')
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .send(createColumnDto)
        .expect(403);
    });
  });

  describe('updateBoard (PATCH /board-columns/:id)', () => {
    let newColumn: BoardColumn = null;
    let updateColumnDto = null;

    beforeEach(async (): Promise<void> => {
      newColumn = await createColumn(boardColumnRepository, 'Test column', createdBoard);

      // Новые данные для доски
      updateColumnDto = {
        title: 'Updated column'
      };
    });

    it('should update a new column', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/board-columns/${newColumn.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(updateColumnDto)
        .expect(204);

      const column: BoardColumn | null = await boardColumnRepository.findOne({
        where: { id: newColumn.id }
      });
      expect(column.title).toBe('Updated column');
      expect(column.order).toBe(1);
      expect(new Date(column.created_at).getTime()).toEqual(new Date(newColumn.created_at).getTime());
      expect(new Date(column.updated_at).getTime()).toBeGreaterThan(new Date(newColumn.updated_at).getTime());
    });

    it('should update a new column by SUPER_ADMIN', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/board-columns/${newColumn.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .send(updateColumnDto)
        .expect(204);

      const column: BoardColumn | null = await boardColumnRepository.findOne({
        where: { id: newColumn.id }
      });
      expect(column.title).toBe('Updated column');
      expect(column.order).toBe(1);
      expect(new Date(column.created_at).getTime()).toEqual(new Date(newColumn.created_at).getTime());
      expect(new Date(column.updated_at).getTime()).toBeGreaterThan(new Date(newColumn.updated_at).getTime());
    });

    it('should return 400 if title is too short (less than 1 character)', async (): Promise<void> => {
      const invalidUpdateColumnDto = {
        title: ''
      };

      await request(app.getHttpServer())
        .patch(`/board-columns/${newColumn.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidUpdateColumnDto)
        .expect(400);
    });

    it('should return 400 if title is too long (more than 50 characters)', async (): Promise<void> => {
      const invalidUpdateColumnDto = {
        title: 'A very long title that exceeds the maximum length of fifty characters'
      };

      await request(app.getHttpServer())
        .patch(`/board-columns/${newColumn.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidUpdateColumnDto)
        .expect(400);
    });

    it('should return 400 if order is not a number', async (): Promise<void> => {
      const invalidUpdateColumnDto = {
        title: 'Valid Title',
        order: 'string_instead_of_number'
      };

      await request(app.getHttpServer())
        .patch(`/board-columns/${newColumn.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidUpdateColumnDto)
        .expect(400);
    });

    it('should return 404 error if column does not exist', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch('/board-columns/999')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(updateColumnDto)
        .expect(404);
    });
  });

  describe('archiveBoard (PATCH /board-columns/:id/archive)', () => {
    let newColumn: BoardColumn = null;

    beforeEach(async (): Promise<void> => {
      newColumn = await createColumn(boardColumnRepository, 'Test column', createdBoard);
    });

    it('should archive the column', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/board-columns/${newColumn.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      const column: BoardColumn | null = await boardColumnRepository.findOne({
        where: { id: newColumn.id },
        withDeleted: true
      });
      expect(column).toBeDefined();
      expect(column.deleted_at).not.toBeNull();
      expect(new Date(column.created_at).getTime()).toEqual(new Date(newColumn.created_at).getTime());
      expect(new Date(column.updated_at).getTime()).toBeGreaterThan(new Date(newColumn.updated_at).getTime());
    });

    it('should archive the column by SUPER_ADMIN', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/board-columns/${newColumn.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(200);

      const column: BoardColumn | null = await boardColumnRepository.findOne({
        where: { id: newColumn.id },
        withDeleted: true
      });
      expect(column).toBeDefined();
      expect(column.deleted_at).not.toBeNull();
      expect(new Date(column.created_at).getTime()).toEqual(new Date(newColumn.created_at).getTime());
      expect(new Date(column.updated_at).getTime()).toBeGreaterThan(new Date(newColumn.updated_at).getTime());
    });

    it('should return 401 error code if user is not authenticated', async (): Promise<void> => {
      await request(app.getHttpServer()).patch(`/board-columns/${newColumn.id}/archive`).expect(401);
    });

    it('should return 403 error code if the user is not the creator and is not SUPER_ADMIN', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/board-columns/${newColumn.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);
    });

    it('should return 404 error code id the column does not exist', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch('/board-columns/123/archive')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);
    });
  });

  describe('restoreColumn (PATCH /board-columns/:id/restore)', () => {
    let newColumn: BoardColumn = null;

    beforeEach(async (): Promise<void> => {
      newColumn = await createColumn(boardColumnRepository, 'Test column', createdBoard);
      // Архивируем колонку
      await request(app.getHttpServer())
        .patch(`/board-columns/${newColumn.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);
    });

    it('should restore the column', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/board-columns/${newColumn.id}/restore`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      const column: BoardColumn | null = await boardColumnRepository.findOne({
        where: { id: newColumn.id }
      });
      expect(column).toBeDefined();
      expect(column.deleted_at).toBeNull();
      expect(new Date(column.created_at).getTime()).toEqual(new Date(newColumn.created_at).getTime());
      expect(new Date(column.updated_at).getTime()).toBeGreaterThan(new Date(newColumn.updated_at).getTime());
    });

    it('should restore the column by SUPER_ADMIN', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/board-columns/${newColumn.id}/restore`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(200);

      const column: BoardColumn | null = await boardColumnRepository.findOne({
        where: { id: newColumn.id }
      });
      expect(column).toBeDefined();
      expect(column.deleted_at).toBeNull();
      expect(new Date(column.created_at).getTime()).toEqual(new Date(newColumn.created_at).getTime());
      expect(new Date(column.updated_at).getTime()).toBeGreaterThan(new Date(newColumn.updated_at).getTime());
    });

    it('should return 401 error code if user is not authenticated', async (): Promise<void> => {
      await request(app.getHttpServer()).patch(`/board-columns/${newColumn.id}/restore`).expect(401);
    });

    it('should return 403 error code if the user is not the creator and is not SUPER_ADMIN', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/board-columns/${newColumn.id}/restore`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);
    });

    it('should return 404 error code id the column does not exist', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch('/board-columns/123/restore')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);
    });
  });

  describe('deleteColumn (DELETE /board-columns/:id)', () => {
    let newColumn: BoardColumn = null;

    beforeEach(async (): Promise<void> => {
      newColumn = await createColumn(boardColumnRepository, 'Test column', createdBoard);
      // Архивируем колонку
      await request(app.getHttpServer())
        .patch(`/board-columns/${newColumn.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);
    });

    it('should delete the column', async (): Promise<void> => {
      await request(app.getHttpServer())
        .delete(`/board-columns/${newColumn.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(204);

      const column: BoardColumn | null = await boardColumnRepository.findOne({
        where: { id: newColumn.id }
      });
      expect(column).toBeNull();
    });

    it('should delete the column by SUPER_ADMIN', async (): Promise<void> => {
      await request(app.getHttpServer())
        .delete(`/board-columns/${newColumn.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(204);

      const column: BoardColumn | null = await boardColumnRepository.findOne({
        where: { id: newColumn.id }
      });
      expect(column).toBeNull();
    });

    it('should return 401 error code', async (): Promise<void> => {
      await request(app.getHttpServer()).delete(`/board-columns/${newColumn.id}`).expect(401);
    });

    it('should return 403 error code', async (): Promise<void> => {
      await request(app.getHttpServer())
        .delete(`/board-columns/${newColumn.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);
    });

    it('should return 404 error code', async (): Promise<void> => {
      await request(app.getHttpServer())
        .delete('/board-columns/123')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);
    });
  });
});
