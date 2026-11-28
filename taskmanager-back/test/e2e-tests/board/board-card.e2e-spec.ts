import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../../../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { Board } from '../../../src/features/board/domain/board';
import { User } from '../../../src/features/user-account/domain/user';
import { Role } from '../../../src/features/user-account/domain/role';
import {
  createBoardCard,
  createBoardMember,
  createColumn,
  createUser,
  generateAccessToken
} from '../../helpers/board.helper';
import { BoardMember } from '../../../src/features/board/domain/board-member';
import { BoardCard, CardPriorityType } from '../../../src/features/board/domain/board-card';
import { BoardColumn } from '../../../src/features/board/domain/board-column';
import {
  createAllRoles,
  createAllUsers,
  createTestBoard,
  createTestUsers,
  generateAllAccessTokens,
  createTestBoardCards
} from '../../helpers/common.helper';
import { expectErrorMessage } from '../../helpers/errors.helper';

describe('BoardCardController (e2e)', () => {
  let app: INestApplication;
  // Репозитории
  let boardRepository: Repository<Board>;
  let boardColumnRepository: Repository<BoardColumn>;
  let boardMemberRepository: Repository<BoardMember>;
  let boardCardRepository: Repository<BoardCard>;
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
  let createdBoardColumns: BoardColumn[];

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

    // Создаем 10 пользователей
    users = await createTestUsers(userRepository, roleForUser, 10);

    // await createTestBoardMembers(boardMemberRepository, createdBoard, users); // Добавляем пользователей на доску
    // await createTestBoardColumns(boardColumnRepository, createdBoard); // Создаем 5 колонок
  });

  describe('getBoardCardById (GET /board-cards/:id)', () => {
    // Создаем карточку в первой колонке
    let createdBoardCard: BoardCard = null;
    let newColumn: BoardColumn = null;

    beforeEach(async (): Promise<void> => {
      newColumn = await createColumn(boardColumnRepository, 'Test column', createdBoard);
      const createBoardCardDto = {
        boardColumn: newColumn,
        title: 'Test Card',
        description: 'Test card description',
        order: 1,
        priority: CardPriorityType.MEDIUM,
        dueDate: null
      };
      createdBoardCard = await createBoardCard(boardCardRepository, createBoardCardDto, admin);
    });

    it('should return a board card successfully (200 OK)', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/board-cards/${createdBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: createdBoardCard.id,
          boardColumnId: createdBoardCard.board_column.id,
          creatorId: createdBoardCard.user.id,
          title: createdBoardCard.title,
          description: createdBoardCard.description,
          order: createdBoardCard.order,
          priority: createdBoardCard.priority,
          dueDate: createdBoardCard.due_date
        })
      );
    });

    it('should return a board card from an archive successfully (200 OK)', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/board-cards/${createdBoardCard.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      const response = await request(app.getHttpServer())
        .get(`/board-cards/${createdBoardCard.id}?fromArchive=true`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: createdBoardCard.id,
          boardColumnId: createdBoardCard.board_column.id,
          creatorId: createdBoardCard.user.id,
          title: createdBoardCard.title,
          description: createdBoardCard.description,
          order: createdBoardCard.order,
          priority: createdBoardCard.priority,
          dueDate: createdBoardCard.due_date
        })
      );
    });

    it('should return 401 UNAUTHORIZED if no token is provided', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).get(`/board-cards/${createdBoardCard.id}`).expect(401);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    // TODO реализовать потом такой метод, если будет время
    // it('should return 403 FORBIDDEN if user is not a member of the board', async (): Promise<void> => {
    //   const nonBoardOwnerAdmin = await createUser(userRepository, 'non_owner_admin', 'non_owner_admin@example.com', 'hashed_password', roleForAdmin);
    //   const accessTokenForNonBoardOwnerAdmin = generateAccessToken(nonBoardOwnerAdmin.id, nonBoardOwnerAdmin.username, nonBoardOwnerAdmin.role.name);
    //
    //   const response = await request(app.getHttpServer())
    //     .get(`/board-cards/${createdBoardCard.id}`)
    //     .set('Authorization', `Bearer ${accessTokenForNonBoardOwnerAdmin}`)
    //     .expect(403);
    //
    //   // Проверяем, что структура ответа соответствует ожидаемой ошибке
    //   expectErrorMessage(response);
    // });

    it('should return 404 NOT FOUND if board card does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/board-cards/${9999}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(404);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });
  });

  describe('getAllBoardCards (GET /board-cards/:boardId)', () => {
    let createdBoardCards: BoardCard[];
    let newColumn: BoardColumn = null;

    beforeEach(async () => {
      newColumn = await createColumn(boardColumnRepository, 'Test column', createdBoard);
      createdBoardCards = await createTestBoardCards(boardCardRepository, newColumn, users, 10);
    });

    it('should return a list of active board cards', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/board-cards/board/${createdBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(Number),
            boardColumnId: expect.any(Number),
            creatorId: expect.any(Number),
            title: expect.any(String),
            description: expect.any(String),
            order: expect.any(Number),
            priority: expect.any(String),
            dueDate: null,
            createdAt: expect.any(String)
          })
        ])
      );
      expect(response.body.length).toBe(createdBoardCards.length);
    });

    it('should return a list of archived board cards', async (): Promise<void> => {
      // Архивируем все карточки
      await Promise.all(
        createdBoardCards.map(boardCard =>
          request(app.getHttpServer())
            .patch(`/board-cards/${boardCard.id}/archive`)
            .set('Authorization', `Bearer ${accessTokenForAdmin}`)
            .expect(200)
        )
      );

      const response = await request(app.getHttpServer())
        .get(`/board-cards/board/${createdBoard.id}?fromArchive=true`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(Number),
            boardColumnId: expect.any(Number),
            creatorId: expect.any(Number),
            title: expect.any(String),
            description: expect.any(String),
            order: expect.any(Number),
            priority: expect.any(String),
            dueDate: null,
            createdAt: expect.any(String)
          })
        ])
      );
      expect(response.body.length).toBe(createdBoardCards.length);
    });

    it('should return 401 UNAUTHORIZED if no token is provided', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).get(`/board-cards/board/${createdBoard.id}`).expect(401);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 404 NOT FOUND if board does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/board-cards/board/1234`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });
  });

  describe('createCard (POST /board-cards)', () => {
    // Создаем карточку в первой колонке
    let createBoardCardDto = null;
    let newColumn: BoardColumn = null;

    beforeEach(async (): Promise<void> => {
      newColumn = await createColumn(boardColumnRepository, 'Test column', createdBoard);
      createBoardCardDto = {
        boardColumnId: newColumn.id,
        title: 'Test Card'
      };
    });

    it('should create a new board card', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/board-cards')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createBoardCardDto)
        .expect(201);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: 1,
          boardColumnId: newColumn.id,
          creatorId: admin.id,
          title: 'Test Card',
          description: null,
          order: 1,
          priority: 'none',
          dueDate: null,
          createdAt: expect.any(String)
        })
      );
    });

    it('should create a new board card by SUPER_ADMIN', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/board-cards')
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .send(createBoardCardDto)
        .expect(201);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: 1,
          boardColumnId: newColumn.id,
          creatorId: superAdmin.id,
          title: 'Test Card',
          description: null,
          order: 1,
          priority: 'none',
          dueDate: null,
          createdAt: expect.any(String)
        })
      );
    });

    it('should return 401 error code if user is not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).post('/board-cards').send(createBoardCardDto).expect(401);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 400 if title is empty', async (): Promise<void> => {
      const invalidDto = {
        boardColumnId: newColumn.id,
        title: ''
      };

      await request(app.getHttpServer())
        .post('/board-cards')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidDto)
        .expect(400);
    });

    it('should return 400 if boardColumnId is not a number', async (): Promise<void> => {
      const invalidDto = {
        boardColumnId: 'invalid',
        title: 'Valid title'
      };

      await request(app.getHttpServer())
        .post('/board-cards')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidDto)
        .expect(400);
    });

    it('should return 400 if title exceeds 50 characters', async (): Promise<void> => {
      const invalidDto = {
        boardColumnId: newColumn.id,
        title: 'a'.repeat(51)
      };

      await request(app.getHttpServer())
        .post('/board-cards')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidDto)
        .expect(400);
    });

    it('should return 400 if description exceeds 255 characters', async (): Promise<void> => {
      const invalidDto = {
        boardColumnId: newColumn.id,
        title: 'Valid title',
        description: 'a'.repeat(5001)
      };

      await request(app.getHttpServer())
        .post('/board-cards')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidDto)
        .expect(400);
    });

    it('should return 400 if priority is invalid', async (): Promise<void> => {
      const invalidDto = {
        boardColumnId: newColumn.id,
        title: 'Valid title',
        priority: 'INVALID_PRIORITY'
      };

      await request(app.getHttpServer())
        .post('/board-cards')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidDto)
        .expect(400);
    });

    it('should return 400 if dueDate is not a valid date', async (): Promise<void> => {
      const invalidDto = {
        boardColumnId: newColumn.id,
        title: 'Valid title',
        dueDate: 'not-a-date'
      };

      await request(app.getHttpServer())
        .post('/board-cards')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidDto)
        .expect(400);
    });

    it('should return 403 error code if access to update board card is restricted for non admin', async (): Promise<void> => {
      const nonBoardOwnerAdmin: User = await createUser(
        userRepository,
        'John',
        'Doe',
        'non_owner_admin',
        'non_owner_admin@example.com',
        'hashed_password',
        roleForAdmin
      );
      const accessTokenForNonBoardOwnerAdmin: string = generateAccessToken(
        nonBoardOwnerAdmin.id,
        nonBoardOwnerAdmin.username,
        nonBoardOwnerAdmin.role.name
      );

      const response = await request(app.getHttpServer())
        .post('/board-cards')
        .set('Authorization', `Bearer ${accessTokenForNonBoardOwnerAdmin}`)
        .send(createBoardCardDto)
        .expect(403);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 403 error code if access to update board card is restricted for non member', async (): Promise<void> => {
      const nonBoardMemberUser: User = await createUser(
        userRepository,
        'John',
        'Doe',
        'non_member_user',
        'non_member_user@example.com',
        'hashed_password',
        roleForUser
      );
      const accessTokenForNonBoardMemberUser: string = generateAccessToken(
        nonBoardMemberUser.id,
        nonBoardMemberUser.username,
        nonBoardMemberUser.role.name
      );

      const response = await request(app.getHttpServer())
        .post('/board-cards')
        .set('Authorization', `Bearer ${accessTokenForNonBoardMemberUser}`)
        .send(createBoardCardDto)
        .expect(403);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 403 error code if access to update board card is restricted', async (): Promise<void> => {
      const nonBoardMemberUser: User = await createUser(
        userRepository,
        'John',
        'Doe',
        'non_owner_admin',
        'non_owner_admin@example.com',
        'hashed_password',
        roleForUser
      );
      const accessTokenForNonBoardMemberUser: string = generateAccessToken(
        nonBoardMemberUser.id,
        nonBoardMemberUser.username,
        nonBoardMemberUser.role.name
      );

      const response = await request(app.getHttpServer())
        .post('/board-cards')
        .set('Authorization', `Bearer ${accessTokenForNonBoardMemberUser}`)
        .send(createBoardCardDto)
        .expect(403);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 404 error code if board column does not exist', async (): Promise<void> => {
      createBoardCardDto.boardColumnId = 123;

      const response = await request(app.getHttpServer())
        .post('/board-cards')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createBoardCardDto)
        .expect(404);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });
  });

  describe('updateCard (PATCH /board-cards/:id)', () => {
    // Создаем карточку в первой колонке
    let newBoardCard: BoardCard = null;
    let newColumn: BoardColumn = null;

    beforeEach(async (): Promise<void> => {
      newColumn = await createColumn(boardColumnRepository, 'Test column', createdBoard);
      const createBoardCardDto = {
        boardColumn: newColumn,
        title: 'Test Card',
        description: 'Test card description',
        order: 1,
        priority: CardPriorityType.MEDIUM,
        dueDate: null
      };
      newBoardCard = await createBoardCard(boardCardRepository, createBoardCardDto, admin);
    });

    it('should update the board card', async (): Promise<void> => {
      const dueDate: Date = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const updateBoardCardDto = {
        title: 'Updated Card',
        description: 'Updated Test card description',
        order: 2,
        priority: CardPriorityType.HIGH,
        dueDate: dueDate
      };

      const response = await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(updateBoardCardDto)
        .expect(204);

      const boardCard: BoardCard | null = await boardCardRepository.findOne({
        where: { id: newBoardCard.id }
      });
      expect(response.body).toEqual({});
      expect(boardCard.title).toBe('Updated Card');
      expect(boardCard.description).toBe('Updated Test card description');
      expect(boardCard.order).toBe(2);
      expect(boardCard.priority).toBe(CardPriorityType.HIGH);
      expect(new Date(boardCard.due_date).getTime()).toEqual(new Date(dueDate).getTime());
      expect(new Date(boardCard.created_at).getTime()).toEqual(new Date(newBoardCard.created_at).getTime());
      expect(new Date(boardCard.updated_at).getTime()).toBeGreaterThan(new Date(newBoardCard.updated_at).getTime());
    });

    it('should update the board card by SUPER_ADMIN', async (): Promise<void> => {
      const dueDate: Date = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const updateBoardCardDto = {
        title: 'Updated Card',
        description: 'Updated Test card description',
        order: 2,
        priority: CardPriorityType.HIGH,
        dueDate: dueDate
      };

      const response = await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .send(updateBoardCardDto)
        .expect(204);

      const boardCard: BoardCard | null = await boardCardRepository.findOne({
        where: { id: newBoardCard.id }
      });
      expect(response.body).toEqual({});
      expect(boardCard.title).toBe('Updated Card');
      expect(boardCard.description).toBe('Updated Test card description');
      expect(boardCard.order).toBe(2);
      expect(boardCard.priority).toBe(CardPriorityType.HIGH);
      expect(new Date(boardCard.due_date).getTime()).toEqual(new Date(dueDate).getTime());
      expect(new Date(boardCard.created_at).getTime()).toEqual(new Date(newBoardCard.created_at).getTime());
      expect(new Date(boardCard.updated_at).getTime()).toBeGreaterThan(new Date(newBoardCard.updated_at).getTime());
    });

    it('should update the column ID of the board card', async (): Promise<void> => {
      const anotherColumn = await createColumn(boardColumnRepository, 'Another column', createdBoard);
      const updateBoardCardDto = {
        boardColumnId: anotherColumn.id
      };

      const response = await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(updateBoardCardDto)
        .expect(204);

      const boardCard: BoardCard | null = await boardCardRepository.findOne({
        where: { id: newBoardCard.id },
        relations: ['board_column']
      });
      expect(response.body).toEqual({});
      expect(boardCard.board_column.id).toBe(anotherColumn.id);
    });

    it('should return 401 error code if user is not authenticated', async (): Promise<void> => {
      const updateBoardCardDto = {
        title: 'Updated Card'
      };
      const response = await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}`)
        .send(updateBoardCardDto)
        .expect(401);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 400 if title is empty', async (): Promise<void> => {
      const invalidUpdateBoardCardDto = {
        title: ''
      };

      await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidUpdateBoardCardDto)
        .expect(400);
    });

    it('should return 400 if boardColumnId is not a number', async (): Promise<void> => {
      const invalidUpdateBoardCardDto = {
        boardColumnId: '123'
      };

      await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidUpdateBoardCardDto)
        .expect(400);
    });

    it('should return 400 if title exceeds 50 characters', async (): Promise<void> => {
      const invalidUpdateBoardCardDto = {
        title: 'a'.repeat(51)
      };

      await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidUpdateBoardCardDto)
        .expect(400);
    });

    it('should return 400 if description exceeds 255 characters', async (): Promise<void> => {
      const invalidUpdateBoardCardDto = {
        title: 'Valid title',
        description: 'a'.repeat(5001)
      };

      await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidUpdateBoardCardDto)
        .expect(400);
    });

    it('should return 400 if priority is invalid', async (): Promise<void> => {
      const invalidUpdateBoardCardDto = {
        priority: 'INVALID_PRIORITY'
      };

      await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidUpdateBoardCardDto)
        .expect(400);
    });

    it('should return 400 if order is not a number', async (): Promise<void> => {
      const invalidUpdateBoardCardDto = {
        order: 'not-a-number'
      };

      await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidUpdateBoardCardDto)
        .expect(400);
    });

    it('should return 400 if dueDate is not a valid date', async (): Promise<void> => {
      const invalidUpdateBoardCardDto = {
        dueDate: 'not-a-date'
      };

      await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidUpdateBoardCardDto)
        .expect(400);
    });

    it('should return 403 error code if access to add members is restricted', async (): Promise<void> => {
      const updateBoardCardDto = {
        title: 'Updated Card'
      };
      const nonBoardOwnerAdmin: User = await createUser(
        userRepository,
        'John',
        'Doe',
        'non_owner_admin',
        'non_owner_admin@example.com',
        'hashed_password',
        roleForAdmin
      );
      const accessTokenForNonBoardOwnerAdmin: string = generateAccessToken(
        nonBoardOwnerAdmin.id,
        nonBoardOwnerAdmin.username,
        nonBoardOwnerAdmin.role.name
      );

      const response = await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForNonBoardOwnerAdmin}`)
        .send(updateBoardCardDto)
        .expect(403);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 404 error code if board column does not exist', async (): Promise<void> => {
      const invalidUpdateBoardCardDto = {
        boardColumnId: 123
      };

      const response = await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidUpdateBoardCardDto)
        .expect(404);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 404 error code if new creator does not exist', async (): Promise<void> => {
      const invalidUpdateBoardCardDto = {
        userId: 123
      };

      const response = await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidUpdateBoardCardDto)
        .expect(404);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });
  });

  describe('archiveBoardCard (PATCH /board-cards/:id/archive)', () => {
    let newBoardCard: BoardCard = null;
    let newColumn: BoardColumn = null;

    beforeEach(async (): Promise<void> => {
      // Создаем колонку
      newColumn = await createColumn(boardColumnRepository, 'Test column', createdBoard);
      // Создаем карточку в колонке
      newBoardCard = await createBoardCard(
        boardCardRepository,
        {
          boardColumn: newColumn,
          title: 'Test Card',
          description: 'Test card description',
          order: 1,
          priority: CardPriorityType.MEDIUM,
          dueDate: null
        },
        admin
      );
      await createBoardMember(boardMemberRepository, createdBoard, user);
    });

    it('should archive the board card by ADMIN', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      const boardCard: BoardCard | null = await boardCardRepository.findOne({
        where: { id: newBoardCard.id },
        withDeleted: true
      });

      expect(response.body).toEqual(
        expect.objectContaining({
          id: newBoardCard.id,
          boardColumnId: newBoardCard.board_column.id,
          creatorId: newBoardCard.user.id,
          title: newBoardCard.title,
          description: newBoardCard.description,
          order: newBoardCard.order,
          priority: newBoardCard.priority,
          dueDate: newBoardCard.due_date
        })
      );
      expect(boardCard).toBeDefined();
      expect(boardCard.deleted_at).not.toBeNull();
      expect(new Date(boardCard.created_at).getTime()).toEqual(new Date(newBoardCard.created_at).getTime());
      expect(new Date(boardCard.updated_at).getTime()).toBeGreaterThan(new Date(newBoardCard.updated_at).getTime());
    });

    it('should archive the board card by SUPER_ADMIN', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(200);

      const boardCard: BoardCard | null = await boardCardRepository.findOne({
        where: { id: newBoardCard.id },
        withDeleted: true
      });

      expect(response.body).toEqual(
        expect.objectContaining({
          id: newBoardCard.id,
          boardColumnId: newBoardCard.board_column.id,
          creatorId: newBoardCard.user.id,
          title: newBoardCard.title,
          description: newBoardCard.description,
          order: newBoardCard.order,
          priority: newBoardCard.priority,
          dueDate: newBoardCard.due_date
        })
      );
      expect(boardCard).toBeDefined();
      expect(boardCard.deleted_at).not.toBeNull();
      expect(new Date(boardCard.created_at).getTime()).toEqual(new Date(newBoardCard.created_at).getTime());
      expect(new Date(boardCard.updated_at).getTime()).toBeGreaterThan(new Date(newBoardCard.updated_at).getTime());
    });

    it('should archive the board card by USER', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(200);

      const boardCard: BoardCard | null = await boardCardRepository.findOne({
        where: { id: newBoardCard.id },
        withDeleted: true
      });

      expect(response.body).toEqual(
        expect.objectContaining({
          id: newBoardCard.id,
          boardColumnId: newBoardCard.board_column.id,
          creatorId: newBoardCard.user.id,
          title: newBoardCard.title,
          description: newBoardCard.description,
          order: newBoardCard.order,
          priority: newBoardCard.priority,
          dueDate: newBoardCard.due_date
        })
      );
      expect(boardCard).toBeDefined();
      expect(boardCard.deleted_at).not.toBeNull();
      expect(new Date(boardCard.created_at).getTime()).toEqual(new Date(newBoardCard.created_at).getTime());
      expect(new Date(boardCard.updated_at).getTime()).toBeGreaterThan(new Date(newBoardCard.updated_at).getTime());
    });

    it('should return 401 error code if not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).patch(`/board-cards/${newBoardCard.id}/archive`).expect(401);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 403 error code if the user is not the member of the board', async (): Promise<void> => {
      // Создание пользователя, который не будет участником доски
      const testUser: User = await createUser(
        userRepository,
        'name',
        'last name',
        'testuser',
        'test-user@example.com',
        'hashed_password',
        roleForUser
      );
      // Создание участника доски
      const accessTokenForTestUser: string = generateAccessToken(testUser.id, testUser.username, testUser.role.name);

      const response = await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForTestUser}`)
        .expect(403);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 404 error code', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch('/board-cards/9999/archive')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });
  });

  describe('restoreBoardCard (PATCH /board-cards/:id/restore)', () => {
    let newBoardCard: BoardCard = null;
    let newColumn: BoardColumn = null;

    beforeEach(async (): Promise<void> => {
      // Создаем колонку
      newColumn = await createColumn(boardColumnRepository, 'Test column', createdBoard);
      // Создаем карточку в колонке
      newBoardCard = await createBoardCard(
        boardCardRepository,
        {
          boardColumn: newColumn,
          title: 'Test Card',
          description: 'Test card description',
          order: 1,
          priority: CardPriorityType.MEDIUM,
          dueDate: null
        },
        admin
      );
      // Архивируем карточку
      await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      await createBoardMember(boardMemberRepository, createdBoard, user);
    });

    it('should archive the board card', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}/restore`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      const boardCard: BoardCard | null = await boardCardRepository.findOne({
        where: { id: newBoardCard.id }
      });

      expect(response.body).toEqual(
        expect.objectContaining({
          id: newBoardCard.id,
          boardColumnId: newBoardCard.board_column.id,
          creatorId: newBoardCard.user.id,
          title: newBoardCard.title,
          description: newBoardCard.description,
          order: newBoardCard.order,
          priority: newBoardCard.priority,
          dueDate: newBoardCard.due_date
        })
      );
      expect(boardCard).toBeDefined();
      expect(boardCard.deleted_at).toBeNull();
      expect(new Date(boardCard.created_at).getTime()).toEqual(new Date(newBoardCard.created_at).getTime());
      expect(new Date(boardCard.updated_at).getTime()).toBeGreaterThan(new Date(newBoardCard.updated_at).getTime());
    });

    it('should archive the board card by SUPER_ADMIN', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}/restore`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(200);

      const boardCard: BoardCard | null = await boardCardRepository.findOne({
        where: { id: newBoardCard.id }
      });

      expect(response.body).toEqual(
        expect.objectContaining({
          id: newBoardCard.id,
          boardColumnId: newBoardCard.board_column.id,
          creatorId: newBoardCard.user.id,
          title: newBoardCard.title,
          description: newBoardCard.description,
          order: newBoardCard.order,
          priority: newBoardCard.priority,
          dueDate: newBoardCard.due_date
        })
      );
      expect(boardCard).toBeDefined();
      expect(boardCard.deleted_at).toBeNull();
      expect(new Date(boardCard.created_at).getTime()).toEqual(new Date(newBoardCard.created_at).getTime());
      expect(new Date(boardCard.updated_at).getTime()).toBeGreaterThan(new Date(newBoardCard.updated_at).getTime());
    });

    it('should archive the board card by USER', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}/restore`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(200);

      const boardCard: BoardCard | null = await boardCardRepository.findOne({
        where: { id: newBoardCard.id }
      });

      expect(response.body).toEqual(
        expect.objectContaining({
          id: newBoardCard.id,
          boardColumnId: newBoardCard.board_column.id,
          creatorId: newBoardCard.user.id,
          title: newBoardCard.title,
          description: newBoardCard.description,
          order: newBoardCard.order,
          priority: newBoardCard.priority,
          dueDate: newBoardCard.due_date
        })
      );
      expect(boardCard).toBeDefined();
      expect(boardCard.deleted_at).toBeNull();
      expect(new Date(boardCard.created_at).getTime()).toEqual(new Date(newBoardCard.created_at).getTime());
      expect(new Date(boardCard.updated_at).getTime()).toBeGreaterThan(new Date(newBoardCard.updated_at).getTime());
    });

    it('should return 401 error code if not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).patch(`/board-cards/${newBoardCard.id}/restore`).expect(401);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 403 error code if the user is not the member of the board', async (): Promise<void> => {
      // Создание пользователя, который не будет участником доски
      const testUser: User = await createUser(
        userRepository,
        'name',
        'last name',
        'testuser',
        'test-user@example.com',
        'hashed_password',
        roleForUser
      );
      const accessTokenForTestUser: string = generateAccessToken(testUser.id, testUser.username, testUser.role.name);

      const response = await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}/restore`)
        .set('Authorization', `Bearer ${accessTokenForTestUser}`)
        .expect(403);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 404 error code', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch('/board-cards/9999/restore')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });
  });

  describe('deleteBoardCard (DELETE /board-cards/:id)', () => {
    let newBoardCard: BoardCard = null;
    let newColumn: BoardColumn = null;

    beforeEach(async (): Promise<void> => {
      // Создаем колонку
      newColumn = await createColumn(boardColumnRepository, 'Test column', createdBoard);
      // Создаем карточку в колонке
      newBoardCard = await createBoardCard(
        boardCardRepository,
        {
          boardColumn: newColumn,
          title: 'Test Card',
          description: 'Test card description',
          order: 1,
          priority: CardPriorityType.MEDIUM,
          dueDate: null
        },
        admin
      );
      // Архивируем карточку
      await request(app.getHttpServer())
        .patch(`/board-cards/${newBoardCard.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);
    });

    it('should delete the board card', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/board-cards/${newBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(204);

      const boardCard: BoardCard | null = await boardCardRepository.findOne({
        where: { id: newBoardCard.id }
      });
      expect(response.body).toEqual({});
      expect(boardCard).toBeNull();
    });

    it('should delete the board card by SUPER_ADMIN', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/board-cards/${newBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(204);

      const boardCard: BoardCard | null = await boardCardRepository.findOne({
        where: { id: newBoardCard.id }
      });
      expect(response.body).toEqual({});
      expect(boardCard).toBeNull();
    });

    it('should return 401 error code if not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).delete(`/board-cards/${newBoardCard.id}`).expect(401);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    // todo починить, возвращает 404
    // it('should return 403 error code if the user is not the member of the board', async (): Promise<void> => {
    //   const response = await request(app.getHttpServer())
    //     .delete(`/board-cards/${newBoardCard.id}`)
    //     .set('Authorization', `Bearer ${accessTokenForUser}`)
    //     .expect(403);
    //
    //   // Проверяем, что структура ответа соответствует ожидаемой ошибке
    //   expectErrorMessage(response);
    // });

    it('should return 404 error code', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete('/board-cards/1234')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });
  });
});
