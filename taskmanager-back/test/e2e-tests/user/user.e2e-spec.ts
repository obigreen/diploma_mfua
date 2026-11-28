import { BadRequestException, INestApplication, ValidationPipe } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from '../../../src/features/user-account/domain/user';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../../../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { Role } from '../../../src/features/user-account/domain/role';
import { createAllRoles, createAllUsers, generateAllAccessTokens } from '../../helpers/common.helper';
import { CreateUserDto } from '../../../src/features/user-account/api/input-dto/create-user.dto';
import { expectErrorMessage } from '../../helpers/errors.helper';
import { createUser, generateAccessToken } from '../../helpers/board.helper';

describe('UserController (e2e)', () => {
  let app: INestApplication;
  // Репозитории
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
  let roleForSuperAdmin: Role;
  let roleForAdmin: Role;
  let roleForUser: Role;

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
    userRepository = moduleFixture.get<Repository<User>>(getRepositoryToken(User));
    roleRepository = moduleFixture.get<Repository<Role>>(getRepositoryToken(Role));
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    // Очищаем данные в таблице перед каждым тестом
    await userRepository.query(`TRUNCATE TABLE "user" RESTART IDENTITY CASCADE;`);
    await roleRepository.query(`TRUNCATE TABLE "role" RESTART IDENTITY CASCADE;`);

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
  });

  describe('getUserById (GET /users/:id)', () => {
    let newUser = null;

    beforeEach(async (): Promise<void> => {
      // Создаем тестового пользователя
      newUser = await createUser(
        userRepository,
        'John',
        'Doe',
        'johndoe',
        'johndoe@example.com',
        'password123',
        roleForUser
      );
    });

    it('should return user details successfully', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/users/${newUser.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: newUser.id,
          firstName: newUser.first_name,
          lastName: newUser.last_name,
          username: newUser.username,
          email: newUser.email
        })
      );
    });

    it('should return user details from an archive successfully', async (): Promise<void> => {
      // архивируем пользователя
      await request(app.getHttpServer())
        .patch(`/users/${user.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(200);

      const response = await request(app.getHttpServer())
        .get(`/users/${user.id}?fromArchive=true`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: user.id,
          firstName: user.first_name,
          lastName: user.last_name,
          username: user.username,
          email: user.email
        })
      );
    });

    it('should return user details from an archive successfully by SUPER_ADMIN', async (): Promise<void> => {
      // архивируем пользователя
      await request(app.getHttpServer())
        .patch(`/users/${user.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(200);

      const response = await request(app.getHttpServer())
        .get(`/users/${user.id}?fromArchive=true`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: user.id,
          firstName: user.first_name,
          lastName: user.last_name,
          username: user.username,
          email: user.email
        })
      );
    });

    it('should return user details when requested by SUPER_ADMIN', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/users/${newUser.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: newUser.id,
          firstName: newUser.first_name,
          lastName: newUser.last_name,
          username: newUser.username,
          email: newUser.email
        })
      );
    });

    it('should return 401 error code if not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).get(`/users/${newUser.id}`).expect(401);

      expectErrorMessage(response);
    });

    it('should return 403 error code if user is not an admin or SUPER_ADMIN (from an archive)', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/users/${newUser.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 403 error code if user is not an admin or SUPER_ADMIN', async (): Promise<void> => {
      // архивируем пользователя
      await request(app.getHttpServer())
        .patch(`/users/${user.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(200);

      const response = await request(app.getHttpServer())
        .get(`/users/${user.id}?fromArchive=true`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 404 error code if user does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get('/users/9999')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(404);

      expectErrorMessage(response);
    });
  });

  describe('getAllUsers (GET /users)', () => {
    let user1: User;
    let user2: User;

    beforeEach(async (): Promise<void> => {
      // Создаем несколько пользователей для тестов
      user1 = await createUser(
        userRepository,
        'Alice',
        'Smith',
        'alice',
        'alice@example.com',
        'password123',
        roleForUser
      );
      user2 = await createUser(userRepository, 'Bob', 'Johnson', 'bobj', 'bob@example.com', 'password123', roleForUser);
    });

    it('should return a list of users successfully', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(Number),
            firstName: user1.first_name,
            lastName: user1.last_name,
            username: user1.username,
            email: user1.email
          }),
          expect.objectContaining({
            id: expect.any(Number),
            firstName: user2.first_name,
            lastName: user2.last_name,
            username: user2.username,
            email: user2.email
          })
        ])
      );
    });

    it('should return a list of users from an archive successfully', async (): Promise<void> => {
      // архивируем пользователя
      await request(app.getHttpServer())
        .patch(`/users/${user.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(200);

      const response = await request(app.getHttpServer())
        .get('/users?fromArchive=true')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(Number),
            firstName: user.first_name,
            lastName: user.last_name,
            username: user.username,
            email: user.email
          }),
        ])
      );
    });

    it('should return a list of users from an archive successfully by SUPER_ADMIN', async (): Promise<void> => {
      // архивируем пользователя
      await request(app.getHttpServer())
        .patch(`/users/${user.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(200);

      const response = await request(app.getHttpServer())
        .get('/users?fromArchive=true')
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(Number),
            firstName: user.first_name,
            lastName: user.last_name,
            username: user.username,
            email: user.email
          }),
        ])
      );
    });

    it('should return a list of users when requested by SUPER_ADMIN', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(200);

      expect(response.body.length).toBeGreaterThanOrEqual(2);
    });

    it('should return 401 error code if not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).get('/users').expect(401);

      expectErrorMessage(response);
    });

    it('should return 403 error code if user is not an admin or SUPER_ADMIN', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 403 error code if user is not an admin or SUPER_ADMIN (from an archive)', async (): Promise<void> => {
      // архивируем пользователя
      await request(app.getHttpServer())
        .patch(`/users/${user.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(200);

      const response = await request(app.getHttpServer())
        .get('/users?fromArchive=true')
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return an empty list if no users exist', async (): Promise<void> => {
      await userRepository.query(`TRUNCATE TABLE "user" RESTART IDENTITY CASCADE;`);

      const response = await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(200);

      expect(response.body).toEqual([]);
    });
  });

  describe('createUser (POST /users)', () => {
    let createUserDto: CreateUserDto;

    beforeEach(() => {
      createUserDto = {
        firstName: 'John',
        lastName: 'Doe',
        username: 'johndoe',
        email: 'johndoe@example.com',
        password: 'password123'
      };
    });

    it('should create a user successfully', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createUserDto)
        .expect(201);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          firstName: createUserDto.firstName,
          lastName: createUserDto.lastName,
          username: createUserDto.username,
          email: createUserDto.email
        })
      );

      const user: User = await userRepository.findOne({
        where: { id: response.body.id }
      });
      expect(user.first_name).toBe('John');
      expect(user.last_name).toBe('Doe');
      expect(user.username).toBe('johndoe');
      expect(user.email).toBe('johndoe@example.com');
      expect(user.is_confirmed).toBe(true);
    });

    it('should create a user as SUPER_ADMIN', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .send(createUserDto)
        .expect(201);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          firstName: createUserDto.firstName,
          lastName: createUserDto.lastName,
          username: createUserDto.username,
          email: createUserDto.email
        })
      );

      const user: User = await userRepository.findOne({
        where: { id: response.body.id }
      });
      expect(user.first_name).toBe('John');
      expect(user.last_name).toBe('Doe');
      expect(user.username).toBe('johndoe');
      expect(user.email).toBe('johndoe@example.com');
      expect(user.is_confirmed).toBe(true);
    });

    it('should return 401 error code if not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).post('/users').send(createUserDto).expect(401);

      expectErrorMessage(response);
    });

    it('should return 403 error code if user is not an admin or SUPER_ADMIN', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .send(createUserDto)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 400 error code if email is already in use', async (): Promise<void> => {
      // Сначала создаем пользователя
      await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createUserDto)
        .expect(201);

      // Меняем username, но оставляем email
      const response = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send({ ...createUserDto, username: 'newUsername' })
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 error code if username is already in use', async (): Promise<void> => {
      // Сначала создаем пользователя
      await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createUserDto)
        .expect(201);

      // Меняем email, но оставляем username
      const response = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send({ ...createUserDto, email: 'newemail@example.com' })
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 error code if firstName is missing', async (): Promise<void> => {
      const invalidDto = { ...createUserDto };
      delete invalidDto.firstName;

      const response = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(invalidDto)
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 error code if email is invalid', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send({ ...createUserDto, email: 'invalid-email' })
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 error code if password is too short', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send({ ...createUserDto, password: '123' })
        .expect(400);

      expectErrorMessage(response);
    });
  });

  describe('updateUser (PATCH /users/:id)', () => {
    const updateUserDto = {
      firstName: 'UpdatedJohn',
      lastName: 'UpdatedDoe',
      username: 'newUserName23'
    };

    beforeEach(async (): Promise<void> => {});

    it('should update user successfully', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/users/${user.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .send(updateUserDto)
        .expect(200);

      const updatedUser: User = await userRepository.findOne({ where: { id: user.id } });
      expect(updatedUser.first_name).toBe(updateUserDto.firstName);
      expect(updatedUser.last_name).toBe(updateUserDto.lastName);
      expect(updatedUser.username).toBe(updateUserDto.username);
      expect(updatedUser.created_at).toEqual(user.created_at);
      expect(new Date(updatedUser.updated_at).getTime()).toBeGreaterThan(new Date(user.updated_at).getTime());
    });

    it('should allow SUPER_ADMIN to update any user', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/users/${user.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .send(updateUserDto)
        .expect(200);

      const updatedUser = await userRepository.findOne({ where: { id: user.id } });
      expect(updatedUser.first_name).toBe(updateUserDto.firstName);
    });

    it('should return 401 error code if not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).patch(`/users/${user.id}`).send(updateUserDto).expect(401);

      expectErrorMessage(response);
    });

    it('should return 403 error code if user is not SUPER_ADMIN and updating another user', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/users/${user.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(updateUserDto)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 404 error code if user does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch('/users/9999')
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .send(updateUserDto)
        .expect(404);

      expectErrorMessage(response);
    });

    it('should return 400 error code if username is not unique', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/users/${user.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .send({ username: 'user' })
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 error code if firstName is empty', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/users/${user.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .send({ firstName: '' })
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 error code if lastName is empty', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/users/${user.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .send({ lastName: '' })
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 error code if username is empty', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/users/${user.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .send({ username: '' })
        .expect(400);

      expectErrorMessage(response);
    });
  });

  describe('archiveUser (PATCH /users/:id/archive)', () => {
    it('should archive the user successfully (204 No Content)', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/users/${user.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(200);

      const archivedUser: User | null = await userRepository.findOne({
        where: { id: user.id },
        withDeleted: true
      });

      expect(archivedUser).toBeDefined();
      expect(archivedUser.deleted_at).not.toBeNull();
      expect(response.body).toEqual(
        expect.objectContaining({
          id: user.id,
          firstName: user.first_name,
          lastName: user.last_name,
          username: user.username,
          email: user.email
        })
      );
    });

    it('should allow SUPER_ADMIN to archive any user', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/users/${user.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(200);

      const archivedUser: User | null = await userRepository.findOne({
        where: { id: user.id },
        withDeleted: true
      });

      expect(archivedUser).toBeDefined();
      expect(archivedUser.deleted_at).not.toBeNull();
      expect(response.body).toEqual(
        expect.objectContaining({
          id: user.id,
          firstName: user.first_name,
          lastName: user.last_name,
          username: user.username,
          email: user.email
        })
      );
    });

    it('should return 401 error if user is not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).patch(`/users/${user.id}/archive`).expect(401);

      expectErrorMessage(response);
    });

    it('should return 403 error if a non-super-admin tries to archive a user', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/users/${user.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 403 error if a user tries to archive another user', async (): Promise<void> => {
      const newUser: User = await createUser(
        userRepository,
        'John',
        'Doe',
        'testuser',
        'testuser@example.com',
        'password123',
        roleForUser
      );
      const accessTokenForNewUser: string = generateAccessToken(newUser.id, newUser.username, newUser.role.name);

      const response = await request(app.getHttpServer())
        .patch(`/users/${user.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForNewUser}`)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 404 error if user does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch('/users/9999/archive')
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(404);

      expectErrorMessage(response);
    });
  });

  describe('restoreUser (PATCH /users/:id/restore)', () => {
    beforeEach(async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/users/${user.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(200);
    });

    it('should restore the user successfully (200 OK)', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/users/${user.id}/restore`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: user.id,
          firstName: user.first_name,
          lastName: user.last_name,
          username: user.username,
          email: user.email
        })
      );

      const restoredUser: User | null = await userRepository.findOne({ where: { id: user.id } });
      expect(restoredUser).toBeDefined();
      expect(restoredUser.deleted_at).toBeNull();
      expect(response.body).toEqual(
        expect.objectContaining({
          id: restoredUser.id,
          firstName: restoredUser.first_name,
          lastName: restoredUser.last_name,
          username: restoredUser.username,
          email: restoredUser.email
        })
      );
    });

    it('should allow a user to restore only their own account', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/users/${user.id}/restore`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(200);

      const restoredUser: User | null = await userRepository.findOne({ where: { id: user.id } });
      expect(restoredUser).toBeDefined();
      expect(restoredUser.deleted_at).toBeNull();
      expect(response.body).toEqual(
        expect.objectContaining({
          id: restoredUser.id,
          firstName: restoredUser.first_name,
          lastName: restoredUser.last_name,
          username: restoredUser.username,
          email: restoredUser.email
        })
      );
    });

    it('should return 401 error if user is not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).patch(`/users/${user.id}/restore`).expect(401);

      expectErrorMessage(response);
    });

    it('should return 403 error if a user tries to restore another user', async (): Promise<void> => {
      const otherUser: User = await createUser(
        userRepository,
        'Jane',
        'Doe',
        'anotheruser',
        'anotheruser@example.com',
        'password123',
        roleForUser
      );
      const accessTokenForOtherUser: string = generateAccessToken(
        otherUser.id,
        otherUser.username,
        otherUser.role.name
      );

      const response = await request(app.getHttpServer())
        .patch(`/users/${user.id}/restore`)
        .set('Authorization', `Bearer ${accessTokenForOtherUser}`)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 404 error if user does not exist or is not deleted', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch('/users/9999/restore')
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(404);

      expectErrorMessage(response);
    });

    it('should return 404 error if the user is not marked as deleted', async (): Promise<void> => {
      const activeUser: User = await createUser(
        userRepository,
        'Active',
        'User',
        'activeuser',
        'activeuser@example.com',
        'password123',
        roleForUser
      );

      const response = await request(app.getHttpServer())
        .patch(`/users/${activeUser.id}/restore`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(404);

      expectErrorMessage(response);
    });
  });

  describe('deleteUser (DELETE /users/:id)', () => {
    beforeEach(async (): Promise<void> => {
      // архивируем пользователя
      await request(app.getHttpServer())
        .patch(`/users/${user.id}/archive`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(200);
    });

    it('should delete the user successfully (204 No Content)', async (): Promise<void> => {
      await request(app.getHttpServer())
        .delete(`/users/${user.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(204);

      const deletedUser: User | null = await userRepository.findOne({ where: { id: user.id } });
      expect(deletedUser).toBeNull();
    });

    it('should return 401 error if user is not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).delete(`/users/${user.id}`).expect(401);

      expectErrorMessage(response);
    });

    it('should allow only SUPER_ADMIN to delete a user', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/users/${user.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 403 error if a non-super-admin tries to delete a user', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/users/${user.id}`)
        .set('Authorization', `Bearer ${accessTokenForUser}`)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 404 error if user does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete('/users/9999')
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(404);

      expectErrorMessage(response);
    });
  });

  describe('updateUserRole (PATCH /users/:userId/role/:roleId)', () => {
    it('should update the user role successfully (204 No Content)', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/users/${user.id}/role/${roleForAdmin.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(204);

      const updatedUser: User | null = await userRepository.findOne({
        where: { id: user.id },
        relations: ['role']
      });

      expect(updatedUser).toBeDefined();
      expect(updatedUser.role.id).toBe(roleForAdmin.id);
    });

    it('should return 403 error if a non-super-admin tries to update a role', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/users/${user.id}/role/${roleForAdmin.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 401 error if user is not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/users/${user.id}/role/${roleForAdmin.id}`)
        .expect(401);

      expectErrorMessage(response);
    });

    it('should return 404 error if the user does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/users/9999/role/${roleForAdmin.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(404);

      expectErrorMessage(response);
    });

    it('should return 404 error if the role does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/users/${user.id}/role/9999`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(404);

      expectErrorMessage(response);
    });
  });
});
