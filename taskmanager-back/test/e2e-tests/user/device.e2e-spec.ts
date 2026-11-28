import { BadRequestException, INestApplication, ValidationPipe } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from '../../../src/features/user-account/domain/user';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../../../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { Role } from '../../../src/features/user-account/domain/role';
import { createAllRoles, createAllUsers, generateAllAccessTokens } from '../../helpers/common.helper';
import { expectErrorMessage } from '../../helpers/errors.helper';
import { Device } from '../../../src/features/user-account/domain/device';
import cookieParser from 'cookie-parser';

describe('DeviceController (e2e)', () => {
  let app: INestApplication;
  // Репозитории
  let userRepository: Repository<User>;
  let roleRepository: Repository<Role>;
  let deviceRepository: Repository<Device>;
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
    deviceRepository = moduleFixture.get<Repository<Device>>(getRepositoryToken(Device));
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    // Очищаем данные в таблице перед каждым тестом
    await userRepository.query(`TRUNCATE TABLE "user" RESTART IDENTITY CASCADE;`);
    await roleRepository.query(`TRUNCATE TABLE "role" RESTART IDENTITY CASCADE;`);
    await deviceRepository.query(`TRUNCATE TABLE "device" RESTART IDENTITY CASCADE;`);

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

  describe('getAllDevices (GET /devices)', () => {
    let cookies: string;

    beforeEach(async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          usernameOrEmail: 'user@example.com',
          password: 'password123'
        })
        .expect(200);

      cookies = response.headers['set-cookie'];
    });

    it('should return a list of user devices (200 OK)', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get('/devices')
        .set('Cookie', cookies)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(Number),
            ip: expect.any(String),
            name: expect.any(String),
            lastActiveDate: expect.any(String)
          })
        ])
      );
    });

    it('should return 401 UNAUTHORIZED if no refreshToken provided', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).get('/devices').expect(401);

      expectErrorMessage(response);
    });
  });

  describe('deleteAllDeviceExceptCurrent (DELETE /devices)', () => {
    let cookies: string[];

    beforeEach(async (): Promise<void> => {
      cookies = [];

      // Логиним пользователя 3 раза, создавая 3 сессии (устройства)
      for (let i = 0; i < 3; i++) {
        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send({
            usernameOrEmail: 'user@example.com',
            password: 'password123'
          })
          .expect(200);

        cookies.push(response.headers['set-cookie']);
      }
    });

    it('should delete all devices except the current one (204 NO CONTENT)', async (): Promise<void> => {
      await request(app.getHttpServer())
        .delete('/devices')
        .set('Cookie', cookies[0])
        .expect(204);

      // Проверяем, что осталось только одно устройство
      const response = await request(app.getHttpServer())
        .get('/devices')
        .set('Cookie', cookies[0])
        .expect(200);

      expect(response.body.length).toBe(1);
      expect(response.body[0].id).toBe(1);
    });

    it('should return 401 UNAUTHORIZED if no refreshToken provided', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).delete('/devices').expect(401);

      expectErrorMessage(response);
    });
  });

  describe('deleteDeviceById (DELETE /devices/:id)', () => {
    let cookies: string[];
    let userDevices: Device[];

    beforeEach(async (): Promise<void> => {
      cookies = [];

      // Логиним пользователя 3 раза, создавая 3 сессии (устройства)
      for (let i = 0; i < 3; i++) {
        const response = await request(app.getHttpServer())
          .post('/auth/login')
          .send({
            usernameOrEmail: 'user@example.com',
            password: 'password123'
          })
          .expect(200);

        cookies.push(response.headers['set-cookie']);
      }

      // Получаем устройства пользователя
      const response = await request(app.getHttpServer())
        .get('/devices')
        .set('Cookie', cookies[0])
        .expect(200);

      userDevices = response.body;
    });

    it('should delete a specific user device (204 NO CONTENT)', async (): Promise<void> => {
      const deviceToDelete = userDevices[0];

      await request(app.getHttpServer())
        .delete(`/devices/${deviceToDelete.id}`)
        .set('Cookie', cookies[0])
        .expect(204);

      // Проверяем, что устройство действительно удалилось
      const response = await request(app.getHttpServer())
        .get('/devices')
        .set('Cookie', cookies[0])
        .expect(200);

      expect(response.body.some((device: any) => device.id === deviceToDelete.id)).toBe(false);
    });

    it('should return 401 UNAUTHORIZED if no refreshToken provided', async (): Promise<void> => {
      const response = await request(app.getHttpServer()).delete(`/devices/${userDevices[0].id}`).expect(401);

      expectErrorMessage(response);
    });

    it('should return 403 FORBIDDEN if a user tries to delete another user’s device', async (): Promise<void> => {
      // Логиним второго пользователя и получаем `refreshToken`
      const authResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          usernameOrEmail: 'admin@example.com',
          password: 'password123'
        })
        .expect(200);

      const anotherUserCookies = authResponse.headers['set-cookie'];

      // Второй пользователь пытается удалить устройство первого пользователя
      const response = await request(app.getHttpServer())
        .delete(`/devices/${userDevices[0].id}`)
        .set('Cookie', anotherUserCookies)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 404 NOT FOUND if trying to delete a non-existing device', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete('/devices/99999')
        .set('Cookie', cookies[0])
        .expect(404);

      expectErrorMessage(response);
    });
  });
});
