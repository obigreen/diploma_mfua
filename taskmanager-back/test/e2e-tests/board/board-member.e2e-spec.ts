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
import { BoardMember } from '../../../src/features/board/domain/board-member';
import { createMember } from '../../helpers/user.helper';
import { expectErrorMessage } from '../../helpers/errors.helper';

describe('BoardMemberController (e2e)', () => {
  let app: INestApplication;
  let boardRepository: Repository<Board>;
  let boardMemberRepository: Repository<BoardMember>;
  let userRepository: Repository<User>;
  let roleRepository: Repository<Role>;
  let accessTokenForSuperAdmin: string;
  let accessTokenForAdmin: string;
  let accessTokenForUser: string;
  let createdBoard: Board;
  let createdBoardMember: BoardMember;
  let user: User;
  let superAdmin: User;
  let admin: User;
  let roleForUser: Role;

  beforeAll(async (): Promise<void> => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule]
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true, stopAtFirstError: true }));
    await app.init();

    // Получаем репозиторий для работы с тестовой базой
    boardRepository = moduleFixture.get<Repository<Board>>(getRepositoryToken(Board));
    boardMemberRepository = moduleFixture.get<Repository<BoardMember>>(getRepositoryToken(BoardMember));
    userRepository = moduleFixture.get<Repository<User>>(getRepositoryToken(User));
    roleRepository = moduleFixture.get<Repository<Role>>(getRepositoryToken(Role));
  });

  afterAll(async (): Promise<void> => {
    await app.close();
  });

  beforeEach(async (): Promise<void> => {
    // Очищаем данные в таблице перед каждым тестом
    await boardRepository.query(`TRUNCATE TABLE "board" RESTART IDENTITY CASCADE;`);
    await boardMemberRepository.query(`TRUNCATE TABLE "board_member" RESTART IDENTITY CASCADE;`);
    await roleRepository.query(`TRUNCATE TABLE "role" RESTART IDENTITY CASCADE;`);
    await userRepository.query(`TRUNCATE TABLE "user" RESTART IDENTITY CASCADE;`);

    // Создаем роли
    const roleForSuperAdmin = await createRole(roleRepository, RoleType.SUPER_ADMIN, 'главный администратор');
    const roleForAdmin = await createRole(roleRepository, RoleType.ADMIN, 'администратор');
    roleForUser = await createRole(roleRepository, RoleType.USER, 'пользователь');

    // Создаем пользователей
    superAdmin = await createUser(
      userRepository,
      'name',
      'last name',
      'test_super-admin',
      'test_super-admin@example.com',
      'hashed_password',
      roleForSuperAdmin
    );
    admin = await createUser(userRepository, 'name', 'last name','test_admin', 'test_admin@example.com', 'hashed_password', roleForAdmin);
    user = await createUser(userRepository, 'name', 'last name','test_user', 'test_user@example.com', 'hashed_password', roleForUser);

    // Генерируем токены
    accessTokenForSuperAdmin = generateAccessToken(superAdmin.id, superAdmin.username, superAdmin.role.name);
    accessTokenForAdmin = generateAccessToken(admin.id, admin.username, admin.role.name);
    accessTokenForUser = generateAccessToken(user.id, user.username, user.role.name);

    // Создаем доску и делаем админа ее создателем
    createdBoard = await createBoard(boardRepository, 'Test board', 'Test description for board', admin);
    createdBoardMember = await createMember(boardMemberRepository, createdBoard, admin);
  });

  describe('getAllMembersForASpecificBoard (GET /board-members/board/:boardId)', () => {
    it('should return a list of active boards', async (): Promise<void> => {
      // Создание пользователей, которые будут членами доски
      const users = await Promise.all(
        Array.from({ length: 10 }, async (_, i) =>
          createUser(userRepository, 'name', 'last name',`user${i}`, `user${i}@example.com`, 'hashed_password', roleForUser)
        )
      );

      // Создание и сохранение участников доски
      const boardMembersData = users.map(user => ({
        board: createdBoard,
        user: user,
        fullName: user.username,
        username: user.username,
        roleName: user.role.description,
        joinedAt: new Date()
      }));
      await Promise.all(boardMembersData.map(boardMember => boardMemberRepository.save(boardMember)));

      const response = await request(app.getHttpServer())
        .get(`/board-members/board/${createdBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(Number),
            boardId: expect.any(Number),
            memberId: expect.any(Number),
            fullName: expect.any(String),
            username: expect.any(String),
            roleName: expect.any(String),
            joinedAt: expect.any(String)
          })
        ])
      );
      expect(response.body.length).toBe(boardMembersData.length + 1); // вместе с создателем доски
    });
  });

  describe('getBoardMember (GET /board-members/board/:boardId/user/:userId)', () => {
    it('should return a list of active boards', async (): Promise<void> => {
      // Создание пользователя, который будет участником
      const testUser: User = await createUser(
        userRepository,
        'name',
        'last name',
        'test user',
        'test-user@example.com',
        'hashed_password',
        roleForUser
      );
      // Создание и сохранение участника доски
      await createMember(boardMemberRepository, createdBoard, testUser);

      const response = await request(app.getHttpServer())
        .get(`/board-members/board/${createdBoard.id}/user/${testUser.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          boardId: expect.any(Number),
          memberId: expect.any(Number),
          fullName: expect.any(String),
          username: expect.any(String),
          roleName: expect.any(String),
          joinedAt: expect.any(String)
        })
      );
    });
  });

  describe('createBoardMember (POST /board-members)', () => {
    let testUser = null;
    let createBoardMemberDto = null;

    beforeEach(async (): Promise<void> => {
      // Создание пользователя, который будет участником доски
      testUser = await createUser(userRepository, 'name', 'last name','testuser', 'test-user@example.com', 'hashed_password', roleForUser);

      createBoardMemberDto = {
        boardId: createdBoard.id,
        userId: testUser.id
      };
    });

    it('should create a new member', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/board-members')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createBoardMemberDto)
        .expect(201);

      expect(response.body).toMatchObject({
        boardId: createdBoard.id,
        memberId: testUser.id,
        username: 'testuser',
        roleName: 'пользователь'
      });
    });

    it('should return 401 error code if user is not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).post('/board-members').send(createBoardMemberDto).expect(401);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 403 error code if access to add members is restricted', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/board-members')
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .send(createBoardMemberDto)
        .expect(403);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 404 error code if board does not exist', async (): Promise<void> => {
      createBoardMemberDto.boardId = 123;

      const response = await request(app.getHttpServer())
        .post('/board-members')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createBoardMemberDto)
        .expect(404);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 404 error code if user does not exist', async (): Promise<void> => {
      createBoardMemberDto.userId = 123;

      const response = await request(app.getHttpServer())
        .post('/board-members')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createBoardMemberDto)
        .expect(404);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 409 error code if user is already a member of this board', async (): Promise<void> => {
      // Создание участника доски
      await createMember(boardMemberRepository, createdBoard, testUser);

      const response = await request(app.getHttpServer())
        .post('/board-members')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createBoardMemberDto)
        .expect(409);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });
  });

  describe('deleteBoardMember (DELETE /board-members/board/:boardId/user/userId)', () => {
    let testUser = null;
    let testBoardMember = null;

    beforeEach(async (): Promise<void> => {
      // Создание пользователя, который будет участником доски
      testUser = await createUser(userRepository, 'name', 'last name','testuser', 'test-user@example.com', 'hashed_password', roleForUser);
      // Создание участника доски
      testBoardMember = await createMember(boardMemberRepository, createdBoard, testUser);
    });

    it('should delete the member', async (): Promise<void> => {
      await request(app.getHttpServer())
        .delete(`/board-members/board/${createdBoard.id}/user/${testUser.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(204);

      const boardMember: BoardMember | null = await boardMemberRepository.findOne({
        where: { id: testBoardMember.id }
      });
      expect(boardMember).toBeNull();
    });

    it('should delete the member by SUPER_ADMIN', async (): Promise<void> => {
      await request(app.getHttpServer())
        .delete(`/board-members/board/${createdBoard.id}/user/${testUser.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(204);

      const boardMember: BoardMember | null = await boardMemberRepository.findOne({
        where: { id: testBoardMember.id }
      });
      expect(boardMember).toBeNull();
    });

    it('should allow a board member to self-remove from the board', async (): Promise<void> => {
      const testUserMember: BoardMember = await createMember(boardMemberRepository, createdBoard, user);

      await request(app.getHttpServer())
        .delete(`/board-members/board/${createdBoard.id}/user/${user.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(204);

      const boardMember: BoardMember | null = await boardMemberRepository.findOne({
        where: { id: testUserMember.id }
      });
      expect(boardMember).toBeNull();
    });

    it('should return 400 error code', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/board-members/board/${createdBoard.id}/user/${user.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(400);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 401 error code if user is not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/board-members/board/${createdBoard.id}/user/${testUser.id}`)
        .expect(401);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 403 error code if access to delete the member is restricted', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/board-members/board/${createdBoard.id}/user/${testUser.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 403 error code if board creator trying to delete themselves', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/board-members/board/${createdBoard.id}/user/${admin.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(403);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 404 error code if board does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/board-members/board/123/user/${testUser.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 404 error code if user does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/board-members/board/${createdBoard.id}/user/123`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });
  });

  describe('deleteAllBoardMembers (DELETE /board-members/board/:boardId/users)', () => {
    let testUsers = null;
    let testBoardMembers = null;

    beforeEach(async (): Promise<void> => {
      // Создание пользователей, которые будут членами доски
      testUsers = await Promise.all(
        Array.from({ length: 10 }, async (_, i) =>
          createUser(userRepository, 'name', 'last name',`user${i}`, `user${i}@example.com`, 'hashed_password', roleForUser)
        )
      );
      // Создание и сохранение участников доски
      testBoardMembers = testUsers.map(user => ({
        board: createdBoard,
        user: user,
        fullName: user.username,
        username: user.username,
        roleName: user.role.description,
        joinedAt: new Date()
      }));
      await Promise.all(testBoardMembers.map(boardMember => boardMemberRepository.save(boardMember)));
    });

    it('should delete all members except the owner', async (): Promise<void> => {
      const boardId: number = createdBoard.id;
      await request(app.getHttpServer())
        .delete(`/board-members/board/${boardId}/users`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(204);

      const boardMember: BoardMember = await boardMemberRepository
        .createQueryBuilder('board_member')
        .leftJoinAndSelect('board_member.user', 'user')
        .leftJoinAndSelect('user.role', 'role')
        .leftJoinAndSelect('board_member.board', 'board')
        .where('board.id = :boardId', { boardId })
        .getOne();

      expect(boardMember.user.id).toBe(2);
      expect(boardMember.user.role.name).toBe('admin');
    });

    it('should delete all members except the owner by SUPER_ADMIN', async (): Promise<void> => {
      const boardId: number = createdBoard.id;
      await request(app.getHttpServer())
        .delete(`/board-members/board/${boardId}/users`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(204);

      const boardMember: BoardMember = await boardMemberRepository
        .createQueryBuilder('board_member')
        .leftJoinAndSelect('board_member.user', 'user')
        .leftJoinAndSelect('user.role', 'role')
        .leftJoinAndSelect('board_member.board', 'board')
        .where('board.id = :boardId', { boardId })
        .getOne();

      expect(boardMember.user.id).toBe(2);
      expect(boardMember.user.role.name).toBe('admin');
    });

    it('should return 401 error code if user is not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/board-members/board/${createdBoard.id}/users`)
        .expect(401);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 403 error code if access to delete members is restricted', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/board-members/board/${createdBoard.id}/users`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 404 error code if board does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete('/board-members/board/123/users')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });
  });
});
