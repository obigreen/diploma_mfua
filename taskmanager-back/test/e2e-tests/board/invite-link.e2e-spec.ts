import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../../../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { Board } from '../../../src/features/board/domain/board';
import { User } from '../../../src/features/user-account/domain/user';
import { Role, RoleType } from '../../../src/features/user-account/domain/role';
import { createBoard, createInviteLink, createRole, createUser, generateAccessToken } from '../../helpers/board.helper';
import { InviteLink } from '../../../src/features/board/domain/invite-link';
import { BoardMember } from '../../../src/features/board/domain/board-member';
import { createMember } from '../../helpers/user.helper';
import { validate as isUUID } from 'uuid';
import { expectErrorMessage } from '../../helpers/errors.helper';

describe('InviteLinkController (e2e)', () => {
  let app: INestApplication;
  let boardRepository: Repository<Board>;
  let boardMemberRepository: Repository<BoardMember>;
  let inviteLinkRepository: Repository<InviteLink>;
  let userRepository: Repository<User>;
  let roleRepository: Repository<Role>;
  let accessTokenForSuperAdmin: string;
  let accessTokenForAdmin: string;
  let accessTokenForUser: string;
  let user: User;
  let superAdmin: User;
  let admin: User;
  let createdBoard: Board;
  let roleForSuperAdmin;
  let roleForAdmin;
  let roleForUser;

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
    inviteLinkRepository = moduleFixture.get<Repository<InviteLink>>(getRepositoryToken(InviteLink));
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
    await inviteLinkRepository.query(`TRUNCATE TABLE "invite_link" RESTART IDENTITY CASCADE;`);
    await roleRepository.query(`TRUNCATE TABLE "role" RESTART IDENTITY CASCADE;`);
    await userRepository.query(`TRUNCATE TABLE "user" RESTART IDENTITY CASCADE;`);

    // Создаем роли
    roleForUser = await createRole(roleRepository, RoleType.USER, 'пользователь');
    roleForAdmin = await createRole(roleRepository, RoleType.ADMIN, 'администратор');
    roleForSuperAdmin = await createRole(roleRepository, RoleType.SUPER_ADMIN, 'главный администратор');

    // Создаем пользователей
    user = await createUser(userRepository, 'name', 'last name','test_user', 'test_user@example.com', 'hashed_password', roleForUser);
    admin = await createUser(userRepository, 'name', 'last name','test_admin', 'test_admin@example.com', 'hashed_password', roleForAdmin);
    superAdmin = await createUser(
      userRepository,
      'name',
      'last name',
      'test_super-admin',
      'test_super-admin@example.com',
      'hashed_password',
      roleForSuperAdmin
    );

    // Генерируем токены
    accessTokenForAdmin = generateAccessToken(admin.id, admin.username, admin.role.name);
    accessTokenForUser = generateAccessToken(user.id, user.username, user.role.name);
    accessTokenForSuperAdmin = generateAccessToken(superAdmin.id, superAdmin.username, superAdmin.role.name);

    // Создаем доску и делаем создателя владельцем доски
    createdBoard = await createBoard(boardRepository, 'Test board', 'Test description for board', admin);
    await createMember(boardMemberRepository, createdBoard, admin);
  });

  describe('getInviteLink (GET /invite-links/:boardId)', () => {
    let inviteLink = null;

    beforeEach(async (): Promise<void> => {
      // Создание и сохранение ссылки-приглашения
      inviteLink = await createInviteLink(inviteLinkRepository, createdBoard);
    });

    it('should return an invite link for a specific board', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/invite-links/${createdBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      expect(response.body).toEqual({
        inviteLink: expect.any(String)
      });
      expect(isUUID(response.body.inviteLink)).toBe(true);
    });

    it('should return an invite link if user with role SUPER_ADMIN', async () => {
      const response = await request(app.getHttpServer())
        .get(`/invite-links/${createdBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(200);

      expect(response.body).toEqual({
        inviteLink: expect.any(String)
      });
      expect(isUUID(response.body.inviteLink)).toBe(true);
    });

    it('should return 401 UNAUTHORIZED if no token is provided', async () => {
      const response = await request(app.getHttpServer()).get(`/invite-links/${createdBoard.id}`).expect(401);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 403 FORBIDDEN if user has no permission', async () => {
      const response = await request(app.getHttpServer())
        .get(`/invite-links/${createdBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 403 FORBIDDEN if admin is not owner of the board', async () => {
      const invalidAdmin: User = await createUser(userRepository, 'name', 'last name','invalid_admin', 'invalid_admin@example.com', 'hashed_password', roleForAdmin);
      const accessTokenForInvalidAdmin: string = generateAccessToken(invalidAdmin.id, invalidAdmin.username, invalidAdmin.role.name);

      const response = await request(app.getHttpServer())
        .get(`/invite-links/${createdBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForInvalidAdmin}`)
        .expect(403);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 404 NOT FOUND if board does not exist', async () => {
      const response = await request(app.getHttpServer())
        .get(`/invite-links/99999`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });
  });

  describe('generateInviteLink (POST /invite-links/:boardId)', () => {
    it('should generate a new invite link', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post(`/invite-links/${createdBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(201);

      expect(response.body).toMatchObject({
        inviteLink: expect.any(String)
      });
      expect(isUUID(response.body.inviteLink)).toBe(true);
    });

    it('should generate a new invite link by SUPER_ADMIN', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post(`/invite-links/${createdBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(201);

      expect(response.body).toMatchObject({
        inviteLink: expect.any(String)
      });
      expect(isUUID(response.body.inviteLink)).toBe(true);
    });

    it('should return 401 UNAUTHORIZED if no token is provided', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post(`/invite-links/${createdBoard.id}`)
        .expect(401);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 403 FORBIDDEN if user has no permission', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post(`/invite-links/${createdBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 403 FORBIDDEN if admin is not owner of the board', async () => {
      const invalidAdmin: User = await createUser(userRepository, 'name', 'last name','invalid_admin', 'invalid_admin@example.com', 'hashed_password', roleForAdmin);
      const accessTokenForInvalidAdmin: string = generateAccessToken(invalidAdmin.id, invalidAdmin.username, invalidAdmin.role.name);

      const response = await request(app.getHttpServer())
        .post(`/invite-links/${createdBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForInvalidAdmin}`)
        .expect(403);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 404 NOT FOUND if board does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post(`/invite-links/999999`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });
  });

  describe('confirmInvitation (POST /invite-links/confirm-invitation)', () => {
    let inviteLink = null;

    beforeEach(async (): Promise<void> => {
      // Создание и сохранение ссылки-приглашения
      inviteLink = await createInviteLink(inviteLinkRepository, createdBoard);
    });

    it('should confirm invitation successfully (204 NO CONTENT)', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/invite-links/confirm-invitation')
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .send({ inviteCode: inviteLink.invite_code })
        .expect(200);

      const boardMembers: BoardMember[] = await boardMemberRepository.find();
      expect(boardMembers.length).toBe(2);
      expect(boardMembers[0].id).toBe(user.id);
    });

    it('should return 401 UNAUTHORIZED if no token is provided', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/invite-links/confirm-invitation')
        .send({ inviteCode: inviteLink.invite_code })
        .expect(401);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 404 NOT FOUND if invite code does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/invite-links/confirm-invitation')
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .send({ inviteCode: 'a40d36e01-debe-47e8-adfa-5d6aac5cb510' })
        .expect(404);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 409 CONFLICT if user is already a member of the board', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/invite-links/confirm-invitation')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send({ inviteCode: inviteLink.invite_code })
        .expect(409);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });
  })

  describe('confirmInvitation - expired invite code (POST /invite-links/confirm-invitation)', () => {
    let inviteLink = null;

    beforeEach(async (): Promise<void> => {
      // Создание и сохранение ссылки-приглашения
      inviteLink = await createInviteLink(inviteLinkRepository, createdBoard, true);
    });

    it('should return 400 BAD REQUEST if invite code is expired', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/invite-links/confirm-invitation')
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .send({ inviteCode: inviteLink.invite_code })
        .expect(400);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });
  })

  describe('deleteInviteLink (DELETE /invite-links/:boardId)', () => {
    let inviteLink = null;

    beforeEach(async (): Promise<void> => {
      inviteLink = await createInviteLink(inviteLinkRepository, createdBoard);
    });

    it('should delete an invite link successfully', async (): Promise<void> => {
      await request(app.getHttpServer())
        .delete(`/invite-links/${createdBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(204);

      const deletedLink: InviteLink = await inviteLinkRepository.findOne({ where: { board: createdBoard } });
      expect(deletedLink).toBeNull();
    });

    it('should return 403 FORBIDDEN if user is not an admin', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/invite-links/${createdBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 403 FORBIDDEN if admin is not an owner of the board', async (): Promise<void> => {
      const nonBoardOwnerAdmin = await createUser(userRepository, 'name', 'last name','non_owner_admin', 'non_owner_admin@example.com', 'hashed_password', roleForAdmin);
      const accessTokenForNonBoardOwnerAdmin = generateAccessToken(nonBoardOwnerAdmin.id, nonBoardOwnerAdmin.username, nonBoardOwnerAdmin.role.name);

      const response = await request(app.getHttpServer())
        .delete(`/invite-links/${createdBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForNonBoardOwnerAdmin}`)
        .expect(403);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });

    it('should return 404 NOT FOUND if invite link does not exist', async (): Promise<void> => {
      await inviteLinkRepository.delete({ board: createdBoard });

      const response = await request(app.getHttpServer())
        .delete(`/invite-links/${createdBoard.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);

      // Проверяем, что структура ответа соответствует ожидаемой ошибке
      expectErrorMessage(response);
    });
  })
});
