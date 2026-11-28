import { BadRequestException, INestApplication, ValidationPipe } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from '../../../src/features/user-account/domain/user';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../../../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { Role } from '../../../src/features/user-account/domain/role';
import { createAllRoles } from '../../helpers/common.helper';
import { expectErrorMessage } from '../../helpers/errors.helper';
import { createUser } from '../../helpers/board.helper';
import { CodeType, EmailConfirmation } from '../../../src/features/user-account/domain/email-confirmation';
import { randomUUID } from 'crypto';
import { CryptoService } from '../../../src/utils/crypto.service';
import cookieParser from 'cookie-parser';

describe('AuthController (e2e)', () => {
  let app: INestApplication;
  // Репозитории
  let userRepository: Repository<User>;
  let roleRepository: Repository<Role>;
  let emailConfirmationRepository: Repository<EmailConfirmation>;
  // Сервисы
  let cryptoService: CryptoService;
  // Роли
  let roleForSuperAdmin: Role;
  let roleForAdmin: Role;
  let roleForUser: Role;

  beforeAll(async (): Promise<void> => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule]
    }).compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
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
    emailConfirmationRepository = moduleFixture.get<Repository<EmailConfirmation>>(
      getRepositoryToken(EmailConfirmation)
    );
    cryptoService = moduleFixture.get<CryptoService>(CryptoService);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    // Очищаем данные в таблице перед каждым тестом
    await userRepository.query(`TRUNCATE TABLE "user" RESTART IDENTITY CASCADE;`);
    await roleRepository.query(`TRUNCATE TABLE "role" RESTART IDENTITY CASCADE;`);
    await emailConfirmationRepository.query(`TRUNCATE TABLE "email_confirmation" RESTART IDENTITY CASCADE;`);

    // Создаем роли
    ({ roleForSuperAdmin, roleForAdmin, roleForUser } = await createAllRoles(roleRepository));
  });

  describe('POST /auth/registration (User Registration)', () => {
    let newUserDto = null;
    let existingUser: User;

    beforeEach(async (): Promise<void> => {
      // Создаем пользователя, который уже существует в БД
      existingUser = await createUser(
        userRepository,
        'John',
        'Doe',
        'existinguser',
        'existinguser@example.com',
        'password123',
        roleForUser
      );

      newUserDto = {
        firstName: 'Jane',
        lastName: 'Doe',
        username: 'janedoe',
        email: 'janedoe@example.com',
        password: 'password123'
      };
    });

    it('should register a new user successfully (204 NO CONTENT)', async (): Promise<void> => {
      await request(app.getHttpServer()).post('/auth/registration').send(newUserDto).expect(204);

      // Проверяем, что пользователь действительно создан в БД
      const createdUser: User = await userRepository.findOne({ where: { email: newUserDto.email } });
      expect(createdUser).toBeDefined();
      expect(createdUser.username).toBe(newUserDto.username);
    });

    it('should return 400 BAD REQUEST if email is already in use', async (): Promise<void> => {
      const invalidUserDto = { ...newUserDto, email: existingUser.email };

      const response = await request(app.getHttpServer()).post('/auth/registration').send(invalidUserDto).expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 BAD REQUEST if username is already in use', async (): Promise<void> => {
      const invalidUserDto = { ...newUserDto, username: existingUser.username };

      const response = await request(app.getHttpServer()).post('/auth/registration').send(invalidUserDto).expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 BAD REQUEST if input data is invalid', async (): Promise<void> => {
      const invalidUserDto = {
        firstName: '',
        lastName: 'Smith',
        username: 'newusername',
        email: 'invalid-email',
        password: '123'
      };

      const response = await request(app.getHttpServer()).post('/auth/registration').send(invalidUserDto).expect(400);

      expectErrorMessage(response);
    });
  });

  describe('POST /auth/login (User Login)', () => {
    let existingUser: User;

    beforeEach(async (): Promise<void> => {
      // Создаем пользователя, который уже существует в БД
      existingUser = await createUser(
        userRepository,
        'John',
        'Doe',
        'existinguser',
        'existinguser@example.com',
        '$2b$10$2.t/TZFqIvLxMoTYYuu0xe.Qoyv0vK1Pe9gACxLoXiBbxPT1wNPCO',
        roleForUser
      );
    });

    it('should log in the user by email successfully and return tokens (200 OK)', async (): Promise<void> => {
      const loginDto = {
        usernameOrEmail: existingUser.email,
        password: 'password123'
      };

      const response = await request(app.getHttpServer()).post('/auth/login').send(loginDto).expect(200);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.headers['set-cookie']).toEqual(
        expect.arrayContaining([expect.stringContaining('refreshToken=')])
      );
    });

    it('should log in the user by username successfully and return tokens (200 OK)', async (): Promise<void> => {
      const loginDto = {
        usernameOrEmail: existingUser.username,
        password: 'password123'
      };

      const response = await request(app.getHttpServer()).post('/auth/login').send(loginDto).expect(200);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.headers['set-cookie']).toEqual(
        expect.arrayContaining([expect.stringContaining('refreshToken=')])
      );
    });

    it('should return 400 BAD REQUEST if input data is invalid', async (): Promise<void> => {
      const invalidLoginDto = {
        usernameOrEmail: '',
        password: 'short'
      };

      const response = await request(app.getHttpServer()).post('/auth/login').send(invalidLoginDto).expect(400);

      expectErrorMessage(response);
    });

    it('should return 401 UNAUTHORIZED if credentials are incorrect', async (): Promise<void> => {
      const wrongLoginDto = {
        usernameOrEmail: existingUser.email,
        password: 'wrongpassword'
      };

      const response = await request(app.getHttpServer()).post('/auth/login').send(wrongLoginDto).expect(401);

      expectErrorMessage(response);
    });
  });

  describe('POST /auth/registration-confirmation (Confirm Registration)', () => {
    let user: User;
    let confirmationCode: string;
    let expiredConfirmationCode: string;

    beforeEach(async (): Promise<void> => {
      // Создаем тестового пользователя
      user = await createUser(
        userRepository,
        'John',
        'Doe',
        'testuser',
        'testuser@example.com',
        'password123',
        roleForUser
      );

      // Генерируем коды подтверждения
      confirmationCode = randomUUID();
      expiredConfirmationCode = randomUUID();

      // Создаем запись в email_confirmation с актуальным кодом
      await emailConfirmationRepository.save({
        user: user,
        code_type: CodeType.CONFIRMATION,
        confirmation_code: confirmationCode,
        expiration_date: new Date(Date.now() + 10 * 60 * 1000)
      });

      // Создаем запись с просроченным кодом
      await emailConfirmationRepository.save({
        user: user,
        code_type: CodeType.CONFIRMATION,
        confirmation_code: expiredConfirmationCode,
        expiration_date: new Date(Date.now() - 10 * 60 * 1000)
      });
    });

    it('should confirm user registration successfully (204 NO CONTENT)', async (): Promise<void> => {
      await request(app.getHttpServer())
        .post('/auth/registration-confirmation')
        .send({ code: confirmationCode })
        .expect(204);

      // Проверяем, что запись в email_confirmation была удалена
      const confirmationEntry = await emailConfirmationRepository.findOne({
        where: { confirmation_code: confirmationCode }
      });
      expect(confirmationEntry).toBeNull();

      // Проверяем, что регистрация пользователя подтверждена
      const confirmedUser: User = await userRepository.findOne({ where: { email: user.email } });
      expect(confirmedUser).toBeDefined();
      expect(confirmedUser.is_confirmed).toBe(true);
    });

    it('should return 400 BAD REQUEST if confirmation code is expired', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/auth/registration-confirmation')
        .send({ code: expiredConfirmationCode })
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 404 NOT FOUND if confirmation code is not found', async (): Promise<void> => {
      // Подтверждаем регистрацию
      await request(app.getHttpServer())
        .post('/auth/registration-confirmation')
        .send({ code: confirmationCode })
        .expect(204);

      // Повторный запрос должен вернуть ошибку
      const response = await request(app.getHttpServer())
        .post('/auth/registration-confirmation')
        .send({ code: confirmationCode })
        .expect(404);

      expectErrorMessage(response);
    });
  });

  describe('POST /auth/registration-email-resending (Resend Confirmation Code)', () => {
    let user: User;
    let confirmationCode: string;

    beforeEach(async (): Promise<void> => {
      // Создаем тестового пользователя
      user = await createUser(
        userRepository,
        'John',
        'Doe',
        'testuser',
        'testuser@example.com',
        'password123',
        roleForUser
      );

      // Генерируем код подтверждения
      confirmationCode = randomUUID();

      // Создаем запись в email_confirmation
      await emailConfirmationRepository.save({
        user: user,
        code_type: CodeType.CONFIRMATION,
        confirmation_code: confirmationCode,
        expiration_date: new Date(Date.now() + 10 * 60 * 1000)
      });
    });

    it('should resend confirmation code successfully (204 NO CONTENT)', async (): Promise<void> => {
      await request(app.getHttpServer())
        .post('/auth/registration-email-resending')
        .send({ email: user.email })
        .expect(204);
    });

    it('should resend confirmation code successfully (204 NO CONTENT)', async (): Promise<void> => {
      await request(app.getHttpServer())
        .post('/auth/registration-email-resending')
        .send({ email: user.email })
        .expect(204);

      const updatedConfirmationEntry = await emailConfirmationRepository.findOne({
        where: { user: { id: user.id } }
      });

      expect(updatedConfirmationEntry).toBeDefined();
      expect(updatedConfirmationEntry.confirmation_code).not.toBe(confirmationCode);

      // Используем новый код для подтверждения регистрации
      await request(app.getHttpServer())
        .post('/auth/registration-confirmation')
        .send({ code: updatedConfirmationEntry.confirmation_code })
        .expect(204);

      // Проверяем, что пользователь теперь подтвержден
      const confirmedUser: User = await userRepository.findOne({ where: { email: user.email } });
      expect(confirmedUser).toBeDefined();
      expect(confirmedUser.is_confirmed).toBe(true);
    });

    it('should return 400 BAD REQUEST if email does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/auth/registration-email-resending')
        .send({ email: 'nonexistent@example.com' })
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 BAD REQUEST if user is already confirmed', async (): Promise<void> => {
      // Помечаем пользователя как подтвержденного
      user.is_confirmed = true;
      await userRepository.save(user);

      const response = await request(app.getHttpServer())
        .post('/auth/registration-email-resending')
        .send({ email: user.email })
        .expect(400);

      expectErrorMessage(response);
    });
  });

  describe('POST /auth/password-recovery (Request Password Recovery)', () => {
    let user: User;
    let recoveryCode: string;

    beforeEach(async (): Promise<void> => {
      // Создаем тестового пользователя
      user = await createUser(
        userRepository,
        'John',
        'Doe',
        'testuser',
        'testuser@example.com',
        'password123',
        roleForUser
      );

      // Генерируем код восстановления пароля
      recoveryCode = randomUUID();
    });

    it('should send password recovery email successfully (204 NO CONTENT)', async (): Promise<void> => {
      await request(app.getHttpServer()).post('/auth/password-recovery').send({ email: user.email }).expect(204);

      // Проверяем, что код восстановления записан в базу
      const recoveryEntry = await emailConfirmationRepository.findOne({
        where: { user: { id: user.id }, code_type: CodeType.RECOVERY },
        order: { created_at: 'DESC' }
      });

      expect(recoveryEntry).toBeDefined();
      expect(recoveryEntry.recovery_code).toBeDefined();
    });

    it('should return 400 BAD REQUEST if email does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/auth/password-recovery')
        .send({ email: 'nonexistent@example.com' })
        .expect(400);

      expectErrorMessage(response);
    });
  });

  describe('POST /auth/new-password (Set New Password)', () => {
    let user: User;
    let recoveryCode: string;

    beforeEach(async (): Promise<void> => {
      // Создаем тестового пользователя
      user = await createUser(
        userRepository,
        'John',
        'Doe',
        'testuser',
        'testuser@example.com',
        'password123',
        roleForUser
      );

      // Генерируем код восстановления и сохраняем в БД
      recoveryCode = randomUUID();
      await emailConfirmationRepository.save({
        user: user,
        code_type: CodeType.RECOVERY,
        recovery_code: recoveryCode,
        expiration_date: new Date(Date.now() + 60 * 60 * 1000)
      });
    });

    it('should successfully change the password (204 NO CONTENT)', async (): Promise<void> => {
      await request(app.getHttpServer())
        .post('/auth/new-password')
        .send({
          newPassword: 'NewSecurePass123',
          recoveryCode: recoveryCode
        })
        .expect(204);

      // Проверяем, что пароль действительно изменился
      const updatedUser: User = await userRepository.findOne({ where: { id: user.id } });
      expect(updatedUser).toBeDefined();
      expect(await cryptoService.comparePasswords('NewSecurePass123', updatedUser.password_hash)).toBe(true);
    });

    it('should return 400 BAD REQUEST if recoveryCode is invalid', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/auth/new-password')
        .send({
          newPassword: 'NewSecurePass123',
          recoveryCode: 'invalid-code'
        })
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 BAD REQUEST if password is too short', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/auth/new-password')
        .send({
          newPassword: '123',
          recoveryCode: recoveryCode
        })
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 BAD REQUEST if recoveryCode is missing', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/auth/new-password')
        .send({
          newPassword: 'NewSecurePass123'
        })
        .expect(400);

      expectErrorMessage(response);
    });
  });

  describe('GET /auth/me (Get Current User Profile)', () => {
    let user: User;
    let accessToken: string;

    beforeEach(async (): Promise<void> => {
      // Создаем тестового пользователя
      user = await createUser(
        userRepository,
        'John',
        'Doe',
        'johndoe',
        'johndoe@example.com',
        '$2b$10$eoUcPWnASqPjVAi2Kna1L.ZQtyXGJNZyM6/5JIkKDiRl3Y31mM.3O',
        roleForUser
      );

      // Логинимся и получаем accessToken
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          usernameOrEmail: user.email,
          password: 'password123'
        })
        .expect(200);

      accessToken = response.body.accessToken;
    });

    it('should return current user info (200 OK)', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          userId: user.id,
          username: user.username,
          email: user.email
        })
      );
    });

    it('should return 401 UNAUTHORIZED if no token is provided', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).get('/auth/me').expect(401);

      expectErrorMessage(response);
    });

    it('should return 401 UNAUTHORIZED if token is invalid', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', 'Bearer invalid_token')
        .expect(401);

      expectErrorMessage(response);
    });
  });

  describe('POST /auth/refresh-token (Refresh Access Token)', () => {
    let user: User;
    let cookies: string;

    beforeEach(async (): Promise<void> => {
      // Создаем тестового пользователя
      user = await createUser(
        userRepository,
        'John',
        'Doe',
        'johndoe',
        'johndoe@example.com',
        '$2b$10$eoUcPWnASqPjVAi2Kna1L.ZQtyXGJNZyM6/5JIkKDiRl3Y31mM.3O',
        roleForUser
      );

      // Логинимся и получаем refreshToken
      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          usernameOrEmail: user.email,
          password: 'password123'
        })
        .expect(200);

      // Извлекаем куки с refreshToken
      cookies = loginResponse.headers['set-cookie'];
    });

    it('should refresh access token successfully (200 OK)', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/auth/refresh-token')
        .set('Cookie', cookies)
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          accessToken: expect.any(String)
        })
      );

      // Проверяем, что refreshToken обновился в куках
      const newCookies = response.headers['set-cookie'];
      expect(newCookies).toBeDefined();
    });

    it('should return 401 UNAUTHORIZED if refreshToken is missing', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).post('/auth/refresh-token').expect(401);

      expectErrorMessage(response);
    });

    it('should return 401 UNAUTHORIZED if refreshToken is invalid', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/auth/refresh-token')
        .set('Cookie', 'refreshToken=invalid_refresh_token')
        .expect(401);

      expectErrorMessage(response);
    });

    it('should return 401 UNAUTHORIZED if refreshToken is expired', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/auth/refresh-token')
        .set('Cookie', 'refreshToken=expired_refresh_token_example')
        .expect(401);

      expectErrorMessage(response);
    });
  });

  describe('POST /auth/logout (Logout user)', () => {
    let user: User;
    let cookies: string;

    beforeEach(async (): Promise<void> => {
      // Создаем тестового пользователя
      user = await createUser(
        userRepository,
        'John',
        'Doe',
        'johndoe',
        'johndoe@example.com',
        '$2b$10$eoUcPWnASqPjVAi2Kna1L.ZQtyXGJNZyM6/5JIkKDiRl3Y31mM.3O',
        roleForUser
      );

      // Логинимся и получаем refreshToken
      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          usernameOrEmail: user.email,
          password: 'password123'
        })
        .expect(200);

      // Извлекаем куки с refreshToken
      cookies = loginResponse.headers['set-cookie'];
    });

    it('should logout user successfully (204 NO CONTENT)', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).post('/auth/logout').set('Cookie', cookies).expect(204);

      // Проверяем, что refreshToken удален из куки
      const newCookies = response.headers['set-cookie'];
      expect(newCookies).toBeDefined();
      expect(newCookies[0]).toContain('refreshToken=;');
    });

    it('should return 401 UNAUTHORIZED if refreshToken is missing', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).post('/auth/logout').expect(401);

      expectErrorMessage(response);
    });

    it('should return 401 UNAUTHORIZED if refreshToken is invalid', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/auth/logout')
        .set('Cookie', 'refreshToken=invalid_refresh_token')
        .expect(401);

      expectErrorMessage(response);
    });
  });
});
