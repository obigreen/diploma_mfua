import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../../../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { Board } from '../../../src/features/board/domain/board';
import { User } from '../../../src/features/user-account/domain/user';
import { Role, RoleType } from '../../../src/features/user-account/domain/role';
import { createBoard, createRole, createUser, generateAccessToken } from '../../helpers/board.helper';
import { BoardColumn } from '../../../src/features/board/domain/board-column';

describe('BoardController (e2e)', () => {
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
  let roleForAdmin: Role;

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
    roleForAdmin = await createRole(roleRepository, RoleType.ADMIN, 'администратор');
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
  });

  describe('getAllBoards (GET /boards)', () => {
    it('should return a list of active boards', async (): Promise<void> => {
      // Создание и сохранение досок
      const boardsData = Array.from({ length: 10 }, (_, i) => ({
        project_name: `project${i}`,
        title: `board ${i}`,
        description: `description for board ${i}`,
        user: admin
      }));
      await Promise.all(boardsData.map(boardData => boardRepository.save(boardData)));

      const response = await request(app.getHttpServer())
        .get('/boards')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(Number),
            title: expect.any(String),
            description: expect.any(String),
            createdAt: expect.any(String)
          })
        ])
      );
      expect(response.body.length).toBe(boardsData.length);
    });

    it('should return a list of archived boards', async (): Promise<void> => {
      // Создание и сохранение досок
      const boardsData = Array.from({ length: 3 }, (_, i) => ({
        project_name: `project${i}`,
        title: `board ${i}`,
        description: `description for board ${i}`,
        user: admin
      }));
      const boards = await Promise.all(boardsData.map(boardData => boardRepository.save(boardData)));

      // Архивируем все доски
      await Promise.all(
        boards.map(board =>
          request(app.getHttpServer())
            .patch(`/boards/${board.id}/archive`)
            .set('Authorization', `Bearer ${accessTokenForAdmin}`)
            .expect(200)
        )
      );

      const response = await request(app.getHttpServer())
        .get('/boards?fromArchive=true')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(Number),
            title: expect.any(String),
            description: expect.any(String),
            createdAt: expect.any(String)
          })
        ])
      );
      expect(response.body.length).toBe(boardsData.length);
    });
  });

  describe('getBoardById (GET /boards/:id)', () => {
    let newBoard: Board = null;

    beforeEach(async (): Promise<void> => {
      // Создание и сохранение новой доски
      newBoard = await createBoard(boardRepository, 'board name', 'description for the board', admin);
    });

    it('should return a single board', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/boards/${newBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      expect(response.body).toMatchObject({
        title: 'board name',
        description: 'description for the board'
      });
    });

    it('should return 404 if board does not exist', async (): Promise<void> => {
      await request(app.getHttpServer())
        .get(`/boards/5`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);
    });
  });

  describe('createBoard (POST /boards)', () => {
    let boardDto = null;

    beforeEach(async (): Promise<void> => {
      boardDto = {
        projectName: 'project-name',
        title: 'board name',
        description: 'description for the board'
      };
    });

    it('should create a new board', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/boards')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(boardDto)
        .expect(201);

      expect(response.body).toMatchObject({
        title: 'board name',
        description: 'description for the board'
      });

      const boards: Board[] = await boardRepository.find();
      expect(boards.length).toBe(1);
      expect(boards[0].title).toBe('board name');
    });

    it('should return 400 if title is too short (less than 1 character)', async (): Promise<void> => {
      const boardDto = {
        title: '',
        description: 'This is a valid description'
      };

      await request(app.getHttpServer())
        .post('/boards')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(boardDto)
        .expect(400);
    });

    it('should return 400 if title is too long (more than 50 characters)', async (): Promise<void> => {
      const boardDto = {
        title: 'A very long title that exceeds the maximum length of fifty characters',
        description: 'This is a valid description'
      };

      await request(app.getHttpServer())
        .post('/boards')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(boardDto)
        .expect(400);
    });

    // it('should return 400 if description is too long (more than 255 characters)', async (): Promise<void> => {
    //   const boardDto = {
    //     title: 'Valid Title',
    //     description: 'A'.repeat(256)
    //   };
    //
    //   await request(app.getHttpServer())
    //     .post('/boards')
    //     .set('Authorization', `Bearer ${accessTokenForAdmin}`)
    //     .send(boardDto)
    //     .expect(400);
    // });

    it('should create a board with no optional fields', async (): Promise<void> => {
      const boardDto = {
        title: 'Board without optional fields',
      };

      const response = await request(app.getHttpServer())
        .post('/boards')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(boardDto)
        .expect(201);

      expect(response.body).toMatchObject({
        title: 'Board without optional fields',
      });
    });

    it('should return 401 error code', async (): Promise<void> => {
      await request(app.getHttpServer()).post('/boards').send(boardDto).expect(401);
    });

    it('should return 403 error code', async (): Promise<void> => {
      await request(app.getHttpServer())
        .post('/boards')
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .send(boardDto)
        .expect(403);
    });
  });

  describe('updateBoard (PATCH /boards/:id)', () => {
    let newBoard: Board = null;
    let updateBoardDto = null;
    let changeBoardOwnerDto = null;
    let newOwner = null;

    beforeEach(async (): Promise<void> => {
      newBoard = await createBoard(boardRepository, 'board name', 'description for the board', admin);
      newOwner = await createUser(
        userRepository,
        'John',
        'Doe',
        'testadmin',
        'test-admin@example.com',
        'hashed_password',
        roleForAdmin
      );

      // Новые данные для доски
      updateBoardDto = {
        title: 'updated board',
        description: 'updated description',
      };

      changeBoardOwnerDto = {
        ownerId: newOwner.id
      };
    });

    it('should update a new board', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/boards/${newBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(updateBoardDto)
        .expect(204);

      const board: Board | null = await boardRepository.findOne({
        where: { id: newBoard.id }
      });
      expect(board.title).toBe('updated board');
      expect(board.description).toBe('updated description');
      expect(new Date(board.created_at).getTime()).toEqual(new Date(newBoard.created_at).getTime());
      expect(new Date(board.updated_at).getTime()).toBeGreaterThan(new Date(newBoard.updated_at).getTime());
    });

    it('should update a new board by SUPER_ADMIN', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/boards/${newBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .send(updateBoardDto)
        .expect(204);

      const board: Board | null = await boardRepository.findOne({
        where: { id: newBoard.id }
      });
      expect(board.title).toBe('updated board');
      expect(board.description).toBe('updated description');
      expect(new Date(board.created_at).getTime()).toEqual(new Date(newBoard.created_at).getTime());
      expect(new Date(board.updated_at).getTime()).toBeGreaterThan(new Date(newBoard.updated_at).getTime());
    });

    it('should update a board owner', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/boards/${newBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(changeBoardOwnerDto)
        .expect(204);

      const board: Board | null = await boardRepository.findOne({
        where: { id: newBoard.id },
        relations: ['user']
      });
      expect(board.user.id).toBe(newOwner.id);
    });

    it('should update a board owner by SUPER_ADMIN', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/boards/${newBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .send(changeBoardOwnerDto)
        .expect(204);

      const board: Board | null = await boardRepository.findOne({
        where: { id: newBoard.id },
        relations: ['user']
      });
      expect(board.user.id).toBe(newOwner.id);
    });

    it('should return 400 if a new owner does not have role ADMIN', async (): Promise<void> => {
      changeBoardOwnerDto.ownerId = user.id;

      await request(app.getHttpServer())
        .patch(`/boards/${newBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(changeBoardOwnerDto)
        .expect(400);
    });

    it('should return 400 if title is too short (less than 1 character)', async (): Promise<void> => {
      const invalidBoard = {
        title: '',
        description: 'This is a valid description',
      };

      await request(app.getHttpServer())
        .patch(`/boards/${newBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidBoard)
        .expect(400);
    });

    it('should return 400 if title is too long (more than 50 characters)', async (): Promise<void> => {
      const invalidBoard = {
        title: 'A very long title that exceeds the maximum length of fifty characters',
        description: 'This is a valid description',
      };

      await request(app.getHttpServer())
        .patch(`/boards/${newBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidBoard)
        .expect(400);
    });

    // it('should return 400 if description is too long (more than 255 characters)', async (): Promise<void> => {
    //   const invalidBoard = {
    //     title: 'Valid Title',
    //     description: 'A'.repeat(256),
    //   };
    //
    //   await request(app.getHttpServer())
    //     .patch(`/boards/${newBoard.id}`)
    //     .set('Authorization', `Bearer ${accessTokenForAdmin}`)
    //     .send(invalidBoard)
    //     .expect(400);
    // });

    it('should return 401 error code if user is not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/boards/${newBoard.id}`)
        .send(updateBoardDto)
        .expect(401);
    });

    it('should return 403 error code if access to update board is restricted', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/boards/${newBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .send(updateBoardDto)
        .expect(403);
    });

    it('should return 404 error if board does not exist', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch('/boards/9999')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(updateBoardDto)
        .expect(404);
    });

    it('should return 404 if a new owner does not exist', async (): Promise<void> => {
      changeBoardOwnerDto.ownerId = 123;

      await request(app.getHttpServer())
        .patch(`/boards/${newBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(changeBoardOwnerDto)
        .expect(404);
    });
  });

  describe('archiveBoard (PATCH /boards/:id/archive)', () => {
    let newBoard: Board = null;
    let updateBoardDto = null;

    beforeEach(async (): Promise<void> => {
      newBoard = await createBoard(boardRepository, 'board name', 'description for the board', admin);

      // Новые данные для доски
      updateBoardDto = {
        title: 'updated board',
        description: 'updated description',
      };
    });

    it('should archive the board', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/boards/${newBoard.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      const board: Board | null = await boardRepository.findOne({
        where: { id: newBoard.id },
        withDeleted: true
      });
      expect(board).toBeDefined();
      expect(board.deleted_at).not.toBeNull();
      expect(new Date(board.created_at).getTime()).toEqual(new Date(newBoard.created_at).getTime());
      expect(new Date(board.updated_at).getTime()).toBeGreaterThan(new Date(newBoard.updated_at).getTime());
    });

    it('should archive the board by SUPER_ADMIN', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/boards/${newBoard.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(200);

      const board: Board | null = await boardRepository.findOne({
        where: { id: newBoard.id },
        withDeleted: true
      });
      expect(board).toBeDefined();
      expect(board.deleted_at).not.toBeNull();
      expect(new Date(board.created_at).getTime()).toEqual(new Date(newBoard.created_at).getTime());
      expect(new Date(board.updated_at).getTime()).toBeGreaterThan(new Date(newBoard.updated_at).getTime());
    });

    it('should update the board', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/boards/${newBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(updateBoardDto)
        .expect(204);

      const board: Board | null = await boardRepository.findOne({
        where: { id: newBoard.id }
      });
      expect(board.title).toBe('updated board');
      expect(board.description).toBe('updated description');
      expect(new Date(board.created_at).getTime()).toEqual(new Date(newBoard.created_at).getTime());
      expect(new Date(board.updated_at).getTime()).toBeGreaterThan(new Date(newBoard.updated_at).getTime());
    });

    it('should return 401 error code if not authenticated', async (): Promise<void> => {
      await request(app.getHttpServer()).patch(`/boards/${newBoard.id}`).send(updateBoardDto).expect(401);
    });

    it('should return 403 error code if the user is not the creator', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/boards/${newBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .send(updateBoardDto)
        .expect(403);
    });

    it('should return 404 error code', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch('/boards/123/archive')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);
    });
  });

  describe('restoreBoard (PATCH /boards/:id/restore)', () => {
    let newBoard: Board = null;

    beforeEach(async (): Promise<void> => {
      // Создание и сохранение новой доски
      newBoard = await createBoard(boardRepository, 'board name', 'description for the board', admin);
      // Архивируем доску
      await request(app.getHttpServer())
        .patch(`/boards/${newBoard.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);
    });

    it('should restore the board by ADMIN (owner)', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/boards/${newBoard.id}/restore`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      const board: Board | null = await boardRepository.findOne({
        where: { id: newBoard.id }
      });
      expect(board).toBeDefined();
      expect(board.deleted_at).toBeNull();
      expect(new Date(board.created_at).getTime()).toEqual(new Date(newBoard.created_at).getTime());
      expect(new Date(board.updated_at).getTime()).toBeGreaterThan(new Date(newBoard.updated_at).getTime());
    });

    it('should restore the board by SUPER_ADMIN', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/boards/${newBoard.id}/restore`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(200);

      const board: Board | null = await boardRepository.findOne({
        where: { id: newBoard.id }
      });
      expect(board).toBeDefined();
      expect(board.deleted_at).toBeNull();
      expect(new Date(board.created_at).getTime()).toEqual(new Date(newBoard.created_at).getTime());
      expect(new Date(board.updated_at).getTime()).toBeGreaterThan(new Date(newBoard.updated_at).getTime());
    });

    it('should return 401 error code', async (): Promise<void> => {
      await request(app.getHttpServer()).patch(`/boards/${newBoard.id}/restore`).expect(401);
    });

    it('should return 403 error code', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/boards/${newBoard.id}/restore`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);
    });

    it('should return 404 error code', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch('/boards/123/restore')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);
    });
  });

  describe('deleteBoard (DELETE /boards/:id)', () => {
    let newBoard: Board = null;

    beforeEach(async (): Promise<void> => {
      // Создание и сохранение новой доски
      newBoard = await createBoard(boardRepository, 'board name', 'description for the board', admin);
      // Архивируем доску
      await request(app.getHttpServer())
        .patch(`/boards/${newBoard.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);
    });

    it('should delete the board by ADMIN (owner)', async (): Promise<void> => {
      await request(app.getHttpServer())
        .delete(`/boards/${newBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(204);

      const board: Board | null = await boardRepository.findOne({
        where: { id: newBoard.id }
      });
      expect(board).toBeNull();
    });

    it('should delete the board by SUPER_ADMIN', async (): Promise<void> => {
      await request(app.getHttpServer())
        .delete(`/boards/${newBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(204);

      const board: Board | null = await boardRepository.findOne({
        where: { id: newBoard.id }
      });
      expect(board).toBeNull();
    });

    it('should return 401 error code', async (): Promise<void> => {
      await request(app.getHttpServer()).delete(`/boards/${newBoard.id}`).expect(401);
    });

    it('should return 403 error code', async (): Promise<void> => {
      await request(app.getHttpServer())
        .delete(`/boards/${newBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);
    });

    it('should return 404 error code', async (): Promise<void> => {
      await request(app.getHttpServer())
        .delete('/boards/123')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);
    });

    it('should delete the board and all associated columns (cascade delete)', async (): Promise<void> => {
      // Создаем колонки для доски
      await Promise.all(
        Array.from({ length: 5 }, (_, i) =>
          boardColumnRepository.save({
            title: `Column ${i + 1}`,
            description: `Description for column ${i + 1}`,
            order: i + 1,
            board: newBoard
          })
        )
      );

      // Удаляем доску
      await request(app.getHttpServer())
        .delete(`/boards/${newBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(204);

      // Проверяем, что все колонки для этой доски удалены
      const columns: BoardColumn[] = await boardColumnRepository.find({
        where: { board: { id: newBoard.id } }
      });

      // Убедимся, что колонки больше не существуют (они должны быть удалены каскадно)
      expect(columns.length).toBe(0);
    });
  });
});
