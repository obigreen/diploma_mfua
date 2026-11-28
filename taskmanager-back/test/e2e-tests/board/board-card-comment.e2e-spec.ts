import { BadRequestException, INestApplication, ValidationPipe } from '@nestjs/common';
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
  createBoardCardComment,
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
  createTestBoardCardComments
} from '../../helpers/common.helper';
import { expectErrorMessage } from '../../helpers/errors.helper';
import { BoardCardMember } from '../../../src/features/board/domain/board-card-member';
import { createMember } from '../../helpers/user.helper';
import { BoardCardComment } from '../../../src/features/board/domain/board-card-comment';

describe('BoardCardMemberController (e2e)', () => {
  let app: INestApplication;
  // Репозитории
  let boardRepository: Repository<Board>;
  let boardColumnRepository: Repository<BoardColumn>;
  let boardMemberRepository: Repository<BoardMember>;
  let boardCardRepository: Repository<BoardCard>;
  let boardCardMemberRepository: Repository<BoardCardMember>;
  let boardCardCommentRepository: Repository<BoardCardComment>;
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
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        stopAtFirstError: true,
        exceptionFactory: errors => {
          return new BadRequestException({
            errorsMessages: errors.map(error => ({
              field: error.property,
              message: Object.values(error.constraints)[0]
            }))
          });
        }
      })
    );
    await app.init();

    // Получаем репозиторий для работы с тестовой базой
    boardRepository = moduleFixture.get<Repository<Board>>(getRepositoryToken(Board));
    boardColumnRepository = moduleFixture.get<Repository<BoardColumn>>(getRepositoryToken(BoardColumn));
    boardMemberRepository = moduleFixture.get<Repository<BoardMember>>(getRepositoryToken(BoardMember));
    boardCardRepository = moduleFixture.get<Repository<BoardCard>>(getRepositoryToken(BoardCard));
    boardCardMemberRepository = moduleFixture.get<Repository<BoardCardMember>>(getRepositoryToken(BoardCardMember));
    boardCardCommentRepository = moduleFixture.get<Repository<BoardCardComment>>(getRepositoryToken(BoardCardComment));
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
    await boardCardCommentRepository.query(`TRUNCATE TABLE "board_card_comment" RESTART IDENTITY CASCADE;`);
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

  describe('getAllBoardCardComments (GET /board-card-comments/board/:boardCardId)', () => {
    let testBoardCardComments = null;

    beforeEach(async () => {
      testBoardCardComments = await createTestBoardCardComments(boardCardCommentRepository, createdBoardCard, users);
    });

    it('should return a list of comments', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/board-card-comments/board/${createdBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(Number),
            boardCardId: expect.any(Number),
            commentatorId: expect.any(Number),
            text: expect.any(String),
            createdAt: expect.any(String),
            updatedAt: expect.any(String)
          })
        ])
      );
      expect(response.body.length).toBe(testBoardCardComments.length);
    });

    it('should return a list of active board cards by SUPER_ADMIN', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/board-card-comments/board/${createdBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(Number),
            boardCardId: expect.any(Number),
            commentatorId: expect.any(Number),
            text: expect.any(String),
            createdAt: expect.any(String),
            updatedAt: expect.any(String)
          })
        ])
      );
      expect(response.body.length).toBe(testBoardCardComments.length);
    });

    it('should return 401 UNAUTHORIZED if no token is provided', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/board-card-comments/board/${createdBoardCard.id}`)
        .expect(401);

      expectErrorMessage(response);
    });

    it('should return 403 FORBIDDEN if no user is not member of this board', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/board-card-comments/board/${createdBoardCard.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 404 NOT FOUND if board card does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get('/board-card-comments/board/123')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);

      expectErrorMessage(response);
    });
  });

  describe('createBoardCardComment (POST /board-card-comments)', () => {
    let newUser: User = null;
    let accessTokenForNewUser: string | null = null;
    let createCommentDto = null;

    beforeEach(async (): Promise<void> => {
      newUser = await createUser(userRepository, 'name', 'last name','test_user', 'test_user@example.com', 'hashed_password', roleForUser);
      accessTokenForNewUser = generateAccessToken(newUser.id, newUser.username, newUser.role.name);
      await createMember(boardMemberRepository, createdBoard, newUser);
      createCommentDto = {
        boardCardId: createdBoardCard.id,
        text: 'text comment'
      };
    });

    it('should create a comment for a board card by board owner (ADMIN)', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/board-card-comments')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createCommentDto)
        .expect(201);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          boardCardId: createdBoardCard.id,
          commentatorId: admin.id,
          text: createCommentDto.text,
          createdAt: expect.any(String),
          updatedAt: expect.any(String)
        })
      );

      const boardCardComment: BoardCardComment = await boardCardCommentRepository.findOne({
        where: { board_card: createdBoardCard, user: admin }
      });

      expect(boardCardComment).toBeDefined();
    });

    it('should create a comment for a board card by board member (USER)', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/board-card-comments')
        .set('Authorization', `Bearer ${accessTokenForNewUser}`)
        .send(createCommentDto)
        .expect(201);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          boardCardId: createdBoardCard.id,
          commentatorId: newUser.id,
          text: createCommentDto.text,
          createdAt: expect.any(String),
          updatedAt: expect.any(String)
        })
      );

      const boardCardComment: BoardCardComment = await boardCardCommentRepository.findOne({
        where: { board_card: createdBoardCard, user: admin }
      });

      expect(boardCardComment).toBeDefined();
    });

    it('should create a comment for a board card by SUPER_ADMIN', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/board-card-comments')
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .send(createCommentDto)
        .expect(201);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          boardCardId: createdBoardCard.id,
          commentatorId: superAdmin.id,
          text: createCommentDto.text,
          createdAt: expect.any(String),
          updatedAt: expect.any(String)
        })
      );

      const boardCardComment: BoardCardComment = await boardCardCommentRepository.findOne({
        where: { board_card: createdBoardCard, user: admin }
      });

      expect(boardCardComment).toBeDefined();
    });

    it('should return 400 error code if request body is empty', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/board-card-comments')
        .set('Authorization', `Bearer ${accessTokenForNewUser}`)
        .send({})
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 error code if boardCardId is missing', async (): Promise<void> => {
      const invalidDto = { ...createCommentDto };
      delete invalidDto.boardCardId;

      const response = await request(app.getHttpServer())
        .post('/board-card-comments')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidDto)
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 error code if text is missing', async (): Promise<void> => {
      const invalidDto = { ...createCommentDto };
      delete invalidDto.text;

      const response = await request(app.getHttpServer())
        .post('/board-card-comments')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidDto)
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 error code if boardCardId is not a number', async (): Promise<void> => {
      const invalidDto = { ...createCommentDto, boardCardId: 'invalid-id' };

      const response = await request(app.getHttpServer())
        .post('/board-card-comments')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidDto)
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 error code if text is not a string', async (): Promise<void> => {
      const invalidDto = { ...createCommentDto, text: 12345 };

      const response = await request(app.getHttpServer())
        .post('/board-card-comments')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidDto)
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 401 error code if user is not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/board-card-comments')
        .send(createCommentDto)
        .expect(401);

      expectErrorMessage(response);
    });

    it('should return 403 error code if user is not a board member or SUPER_ADMIN', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/board-card-comments')
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .send(createCommentDto)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 404 error code if board card does not exist', async (): Promise<void> => {
      // меняем id карточки на несуществующий
      createCommentDto.boardCardId = 123;

      const response = await request(app.getHttpServer())
        .post('/board-card-comments')
        .set('Authorization', `Bearer ${accessTokenForNewUser}`)
        .send(createCommentDto)
        .expect(404);

      expectErrorMessage(response);
    });
  });

  describe('updateBoardCardComment (PATCH /board-card-comments/:id)', () => {
    let newUser: User = null;
    let accessTokenForNewUser: string | null = null;
    let newComment: BoardCardComment = null;

    beforeEach(async (): Promise<void> => {
      newUser = await createUser(
        userRepository,
        'name',
        'last name',
        'test_user',
        'test_user@example.com',
        'hashed_password',
        roleForUser
      );
      accessTokenForNewUser = generateAccessToken(newUser.id, newUser.username, newUser.role.name);
      await createMember(boardMemberRepository, createdBoard, newUser);
      // Создаем комментарий для тестов
      newComment = await createBoardCardComment(
        boardCardCommentRepository,
        {
          boardCardId: createdBoardCard.id,
          text: 'Initial comment text'
        },
        newUser
      );
    });

    it('should update a comment successfully', async (): Promise<void> => {
      const updateDto = { text: 'Updated comment text' };

      await request(app.getHttpServer())
        .patch(`/board-card-comments/${newComment.id}`)
        .set('Authorization', `Bearer ${accessTokenForNewUser}`)
        .send(updateDto)
        .expect(204);

      const updatedComment = await boardCardCommentRepository.findOne({
        where: { id: newComment.id }
      });

      expect(updatedComment.text).toBe(updateDto.text);
    });

    it('should return 400 error code if text is missing', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/board-card-comments/${newComment.id}`)
        .set('Authorization', `Bearer ${accessTokenForNewUser}`)
        .send({})
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 error code if text is not a string', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/board-card-comments/${newComment.id}`)
        .set('Authorization', `Bearer ${accessTokenForNewUser}`)
        .send({ text: 12345 })
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 error code if text exceeds 3000 characters', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/board-card-comments/${newComment.id}`)
        .set('Authorization', `Bearer ${accessTokenForNewUser}`)
        .send({ text: 'A'.repeat(3001) })
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 401 error code if not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/board-card-comments/${newComment.id}`)
        .send({ text: 'New text' })
        .expect(401);

      expectErrorMessage(response);
    });

    it('should return 403 error code if user is not the author and a SUPER_ADMIN', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/board-card-comments/${newComment.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .send({ text: 'Updated by SUPER_ADMIN' })
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 403 error code if user is not the author of this comment', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/board-card-comments/${newComment.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send({ text: 'updated by non author' })
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 404 error code if comment does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch('/board-card-comments/9999')
        .set('Authorization', `Bearer ${accessTokenForNewUser}`)
        .send({ text: 'Some text' })
        .expect(404);

      expectErrorMessage(response);
    });
  });

  describe('deleteBoardCardComment (DELETE /board-card-comments/:id)', () => {
    let newUser: User = null;
    let accessTokenForNewUser: string | null = null;
    let newComment: BoardCardComment = null;

    beforeEach(async (): Promise<void> => {
      newUser = await createUser(userRepository, 'name', 'last name','test_user', 'test_user@example.com', 'hashed_password', roleForUser);
      accessTokenForNewUser = generateAccessToken(newUser.id, newUser.username, newUser.role.name);
      await createMember(boardMemberRepository, createdBoard, newUser);
      // Создаем комментарий для тестов
      newComment = await createBoardCardComment(
        boardCardCommentRepository,
        {
          boardCardId: createdBoardCard.id,
          text: 'Initial comment text'
        },
        newUser
      );
    });

    it('should delete a comment successfully', async (): Promise<void> => {
      await request(app.getHttpServer())
        .delete(`/board-card-comments/${newComment.id}`)
        .set('Authorization', `Bearer ${accessTokenForNewUser}`)
        .expect(204);

      const deletedComment: BoardCardComment = await boardCardCommentRepository.findOne({
        where: { id: newComment.id }
      });

      expect(deletedComment).toBeNull();
    });

    it('should delete a comment as SUPER_ADMIN', async (): Promise<void> => {
      await request(app.getHttpServer())
        .delete(`/board-card-comments/${newComment.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(204);

      const deletedComment: BoardCardComment = await boardCardCommentRepository.findOne({
        where: { id: newComment.id }
      });

      expect(deletedComment).toBeNull();
    });

    it('should return 401 error code if not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).delete(`/board-card-comments/${newComment.id}`).expect(401);

      expectErrorMessage(response);
    });

    it('should return 403 error code if user is not the author or SUPER_ADMIN', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/board-card-comments/${newComment.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 404 error code if comment does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete('/board-card-comments/9999')
        .set('Authorization', `Bearer ${accessTokenForNewUser}`)
        .expect(404);

      expectErrorMessage(response);
    });
  });
});
