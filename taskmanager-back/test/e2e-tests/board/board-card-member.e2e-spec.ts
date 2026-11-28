import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../../../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { Board } from '../../../src/features/board/domain/board';
import { User } from '../../../src/features/user-account/domain/user';
import { Role } from '../../../src/features/user-account/domain/role';
import { createBoardCard, createBoardCardMember, createColumn, createUser } from '../../helpers/board.helper';
import { BoardMember } from '../../../src/features/board/domain/board-member';
import { BoardCard, CardPriorityType } from '../../../src/features/board/domain/board-card';
import { BoardColumn } from '../../../src/features/board/domain/board-column';
import {
  createAllRoles,
  createAllUsers,
  createTestBoard,
  createTestUsers,
  generateAllAccessTokens,
  createTestBoardCardMembers
} from '../../helpers/common.helper';
import { expectErrorMessage } from '../../helpers/errors.helper';
import { BoardCardMember } from '../../../src/features/board/domain/board-card-member';
import { createMember } from '../../helpers/user.helper';

describe('BoardCardMemberController (e2e)', () => {
  let app: INestApplication;
  // Репозитории
  let boardRepository: Repository<Board>;
  let boardColumnRepository: Repository<BoardColumn>;
  let boardMemberRepository: Repository<BoardMember>;
  let boardCardRepository: Repository<BoardCard>;
  let boardCardMemberRepository: Repository<BoardCardMember>;
  let userRepository: Repository<User>;
  let roleRepository: Repository<Role>;
  // Токены
  let accessTokenForSuperAdmin: string;
  let accessTokenForAdmin: string;
  let accessTokenForUser: string;
  // Пользователи
  let superAdmin: User;
  let admin: User;
  let user: User;
  let users: User[];
  let roleForSuperAdmin: Role;
  let roleForAdmin: Role;
  let roleForUser: Role;
  // Сущности
  let createdBoard: Board;
  let createdBoardMember: BoardMember;
  let createdBoardColumn: BoardColumn;
  let createdBoardCard: BoardCard;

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
    boardMemberRepository = moduleFixture.get<Repository<BoardMember>>(getRepositoryToken(BoardMember));
    boardCardRepository = moduleFixture.get<Repository<BoardCard>>(getRepositoryToken(BoardCard));
    boardCardMemberRepository = moduleFixture.get<Repository<BoardCardMember>>(getRepositoryToken(BoardCardMember));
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
    await boardMemberRepository.query(`TRUNCATE TABLE "board_member" RESTART IDENTITY CASCADE;`);
    await boardCardRepository.query(`TRUNCATE TABLE "board_card" RESTART IDENTITY CASCADE;`);
    await boardCardMemberRepository.query(`TRUNCATE TABLE "board_card_member" RESTART IDENTITY CASCADE;`);
    await roleRepository.query(`TRUNCATE TABLE "role" RESTART IDENTITY CASCADE;`);
    await userRepository.query(`TRUNCATE TABLE "user" RESTART IDENTITY CASCADE;`);

    // Создаем роли
    ({ roleForSuperAdmin, roleForAdmin, roleForUser } = await createAllRoles(roleRepository));

    // Создаем пользователей
    ({ superAdmin, admin, user } = await createAllUsers(userRepository, roleForSuperAdmin, roleForAdmin, roleForUser));

    // Генерируем токены
    ({ accessTokenForSuperAdmin, accessTokenForAdmin, accessTokenForUser } = await generateAllAccessTokens(
      superAdmin,
      admin,
      user
    ));

    // Создаем доску и владельца
    ({ createdBoard, createdBoardMember } = await createTestBoard(boardRepository, boardMemberRepository, admin));

    // Создаем пользователей
    users = await createTestUsers(userRepository, roleForUser, 3);
    createdBoardColumn = await createColumn(
      boardColumnRepository,
      'Test column',
      createdBoard
    );

    const createBoardCardDto = {
      boardColumn: createdBoardColumn,
      title: 'Test Card',
      description: 'Test card description',
      order: 1,
      priority: CardPriorityType.MEDIUM,
      dueDate: null
    };
    createdBoardCard = await createBoardCard(boardCardRepository, createBoardCardDto, admin);
  });

  describe('getAllBoardCardMembers (GET /board-card-members/:boardCardId)', () => {
    let testBoardMembers = null;

    beforeEach(async () => {
      testBoardMembers = await createTestBoardCardMembers(boardCardMemberRepository, createdBoardCard, users);
    });

    it('should return a list of active board cards', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/board-card-members/${createdBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(Number),
            boardCardId: expect.any(Number),
            memberId: expect.any(Number),
            joinedAt: expect.any(String)
          })
        ])
      );
      expect(response.body.length).toBe(testBoardMembers.length);
    });

    it('should return a list of active board cards by SUPER_ADMIN', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/board-card-members/${createdBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(Number),
            boardCardId: expect.any(Number),
            memberId: expect.any(Number),
            joinedAt: expect.any(String)
          })
        ])
      );
      expect(response.body.length).toBe(testBoardMembers.length);
    });

    it('should return 401 UNAUTHORIZED if no token is provided', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/board-card-members/${createdBoard.id}`)
        .expect(401);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 403 FORBIDDEN if no user is not member of this board', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/board-card-members/${createdBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 404 NOT FOUND if board card does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/board-card-members/123`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });
  });

  describe('createBoardCardMember (POST /board-card-members)', () => {
    let newUser: User = null;
    let createBoardMemberDto = null;

    beforeEach(async (): Promise<void> => {
      // Создаем пользователя, которого будем добавлять в карточку
      newUser = await createUser(userRepository, 'name', 'last name','test_user', 'test_user@example.com', 'hashed_password', roleForUser);
      // Делаем его участником доски
      await createMember(boardMemberRepository, createdBoard, newUser);
      createBoardMemberDto = {
        boardCardId: createdBoardCard.id,
        userId: newUser.id
      };
    });

    it('should add a user to the board card', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/board-card-members')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createBoardMemberDto)
        .expect(201);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          boardCardId: createdBoardCard.id,
          memberId: newUser.id,
          joinedAt: expect.any(String)
        })
      );

      const boardCardMember: BoardCardMember = await boardCardMemberRepository.findOne({
        where: { board_card: createdBoardCard, user: newUser }
      });

      expect(boardCardMember).toBeDefined();
    });

    it('should add a user to the board card by SUPER_ADMIN', async (): Promise<void> => {
      await request(app.getHttpServer())
        .post('/board-card-members')
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .send(createBoardMemberDto)
        .expect(201);

      const boardCardMember: BoardCardMember = await boardCardMemberRepository.findOne({
        where: { board_card: createdBoardCard, user: newUser }
      });

      expect(boardCardMember).toBeDefined();
    });

    it('should return 401 error code if user is not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/board-card-members')
        .send(createBoardMemberDto)
        .expect(401);

      expectErrorMessage(response);
    });

    it('should return 403 error code if creator is not a board member or SUPER_ADMIN', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/board-card-members')
        .send(createBoardMemberDto)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 403 error code if the user is not a board member', async (): Promise<void> => {
      // меняем id участника доски на пользователя, не являющегося участником доски
      createBoardMemberDto.userId = user.id;

      const response = await request(app.getHttpServer())
        .post('/board-card-members')
        .send(createBoardMemberDto)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 404 error code if board card does not exist', async (): Promise<void> => {
      // меняем id карточки на несуществующий
      createBoardMemberDto.boardCardId = 123;

      const response = await request(app.getHttpServer())
        .post('/board-card-members')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createBoardMemberDto)
        .expect(404);

      expectErrorMessage(response);
    });

    it('should return 404 error code if user does not exist', async (): Promise<void> => {
      // меняем id карточки на несуществующий
      createBoardMemberDto.userId = 123;

      const response = await request(app.getHttpServer())
        .post('/board-card-members')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createBoardMemberDto)
        .expect(404);

      expectErrorMessage(response);
    });

    it('should return 409 error code if user is already a member of the board card', async (): Promise<void> => {
      // Добавляем пользователя в карточку
      await request(app.getHttpServer())
        .post('/board-card-members')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createBoardMemberDto)
        .expect(201);

      // Повторно добавляем того же пользователя (должна быть ошибка 409)
      const response = await request(app.getHttpServer())
        .post('/board-card-members')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createBoardMemberDto)
        .expect(409);

      expectErrorMessage(response);
    });
  });

  describe('deleteBoardCardMember (DELETE /board-card-members/board-card/:boardCardId/user/:userId)', () => {
    let newUser: User = null;
    let boardCardMember: BoardCardMember = null;

    beforeEach(async (): Promise<void> => {
      // Создаем пользователя, которого будем добавлять в карточку
      newUser = await createUser(userRepository, 'name', 'last name', 'test_user', 'test_user@example.com', 'hashed_password', roleForUser);

      // Добавляем пользователя в карточку
      boardCardMember = await createBoardCardMember(boardCardMemberRepository, createdBoardCard, newUser);
    });

    it('should remove a user from the board card', async (): Promise<void> => {
      await request(app.getHttpServer())
        .delete(`/board-card-members/board-card/${createdBoardCard.id}/user/${newUser.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(204);

      const deletedBoardCardMember: BoardCardMember = await boardCardMemberRepository.findOne({
        where: { board_card: createdBoardCard, user: newUser }
      });

      expect(deletedBoardCardMember).toBeNull();
    });

    it('should remove a user from the board card by SUPER_ADMIN', async (): Promise<void> => {
      await request(app.getHttpServer())
        .delete(`/board-card-members/board-card/${createdBoardCard.id}/user/${newUser.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(204);

      const deletedBoardCardMember: BoardCardMember = await boardCardMemberRepository.findOne({
        where: { board_card: createdBoardCard, user: newUser }
      });

      expect(deletedBoardCardMember).toBeNull();
    });

    it('should return 401 error code if not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/board-card-members/board-card/${createdBoardCard.id}/user/${newUser.id}`)
        .expect(401);

      expectErrorMessage(response);
    });

    it('should return 403 error code if not a board member or SUPER_ADMIN', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/board-card-members/board-card/${createdBoardCard.id}/user/${newUser.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 404 error code if the user is not a board member', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/board-card-members/board-card/${createdBoardCard.id}/user/${user.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);

      expectErrorMessage(response);
    });

    it('should return 404 error code if user does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/board-card-members/board-card/${createdBoardCard.id}/user/123`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);

      expectErrorMessage(response);
    });

    it('should return 404 error code if board card does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/board-card-members/board-card/123/user/${newUser.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);

      expectErrorMessage(response);
    });
  });
});
