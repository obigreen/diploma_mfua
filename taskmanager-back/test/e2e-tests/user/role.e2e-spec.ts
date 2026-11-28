import { BadRequestException, INestApplication, ValidationPipe } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from '../../../src/features/user-account/domain/user';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../../../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { Role, RoleType } from '../../../src/features/user-account/domain/role';
import { createAllRoles, createAllUsers, generateAllAccessTokens } from '../../helpers/common.helper';
import { expectErrorMessage } from '../../helpers/errors.helper';
import { createRole } from '../../helpers/user.helper';
import { CreateRoleDto } from '../../../src/features/user-account/api/input-dto/create-role.dto';
import { UpdateRoleDto } from '../../../src/features/user-account/api/input-dto/update-role.dto';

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

  describe('getRole (GET /roles/:id)', () => {
    let createdRole: Role = null;

    beforeEach(async (): Promise<void> => {
      // Создаем новую роль
      createdRole = await createRole(roleRepository, RoleType.ADMIN, 'Administrator');
    });

    it('should return role details successfully (200 OK)', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/roles/${createdRole.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: createdRole.id,
          name: createdRole.name,
          description: createdRole.description
        })
      );
    });

    it('should return 403 error if a non-super-admin tries to get a role', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/roles/${createdRole.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 401 error if user is not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/roles/${createdRole.id}`)
        .expect(401);

      expectErrorMessage(response);
    });

    it('should return 404 error if the role does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get('/roles/9999')
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(404);

      expectErrorMessage(response);
    });
  });

  describe('getAllRoles (GET /roles)', () => {
    it('should return a list of roles successfully (200 OK)', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/roles`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(Number),
            name: expect.any(String),
            description: expect.any(String)
          })
        ])
      );
    });

    it('should return 403 error if a non-super-admin tries to get roles', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/roles`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 401 error if user is not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .get(`/roles`)
        .expect(401);

      expectErrorMessage(response);
    });
  });

  describe('createRole (POST /roles)', () => {
    let createRoleDto: CreateRoleDto;

    beforeEach(async (): Promise<void> => {
      createRoleDto = {
        name: RoleType.MODERATOR,
        description: 'Moderator role with limited administrative privileges'
      };
    });

    it('should create a new role successfully (201 Created)', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/roles')
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .send(createRoleDto)
        .expect(201);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          name: createRoleDto.name,
          description: createRoleDto.description,
          createdAt: expect.any(String)
        })
      );
    });

    it('should return 400 error if name is already exist', async (): Promise<void> => {
      const invalidDto = { ...createRoleDto, name: RoleType.ADMIN };

      const response = await request(app.getHttpServer())
        .post('/roles')
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .send(invalidDto)
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 error if name is missing', async (): Promise<void> => {
      const invalidDto = { ...createRoleDto, name: '' };

      const response = await request(app.getHttpServer())
        .post('/roles')
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .send(invalidDto)
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 error if description is too long', async (): Promise<void> => {
      const invalidDto = { ...createRoleDto, description: 'A'.repeat(256) };

      const response = await request(app.getHttpServer())
        .post('/roles')
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .send(invalidDto)
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 401 error if user is not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/roles')
        .send(createRoleDto)
        .expect(401);

      expectErrorMessage(response);
    });

    it('should return 403 error if a non-super-admin tries to create a role', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .post('/roles')
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(createRoleDto)
        .expect(403);

      expectErrorMessage(response);
    });
  });

  describe('updateRole (PATCH /roles/:id)', () => {
    let updateRoleDto: UpdateRoleDto;

    beforeEach(async (): Promise<void> => {
      updateRoleDto = {
        name: RoleType.MODERATOR,
        description: 'Updated description for moderator role'
      };
    });

    it('should update role successfully (204 No Content)', async (): Promise<void> => {
      await request(app.getHttpServer())
        .patch(`/roles/${roleForUser.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .send(updateRoleDto)
        .expect(204);

      const updatedRole: Role = await roleRepository.findOne({ where: { id: roleForUser.id } });

      expect(updatedRole.name).toBe(updateRoleDto.name);
      expect(updatedRole.description).toBe(updateRoleDto.description);
    });

    it('should return 400 error if name is already exist', async (): Promise<void> => {
      const invalidDto = { ...updateRoleDto, name: RoleType.ADMIN };

      const response = await request(app.getHttpServer())
        .patch(`/roles/${roleForUser.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .send(invalidDto)
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 error if name is missing', async (): Promise<void> => {
      const invalidDto = { ...updateRoleDto, name: '' };

      const response = await request(app.getHttpServer())
        .patch(`/roles/${roleForUser.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .send(invalidDto)
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 400 error if description is too long', async (): Promise<void> => {
      const invalidDto = { ...updateRoleDto, description: 'A'.repeat(256) };

      const response = await request(app.getHttpServer())
        .patch(`/roles/${roleForUser.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .send(invalidDto)
        .expect(400);

      expectErrorMessage(response);
    });

    it('should return 401 error if user is not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/roles/${roleForUser.id}`)
        .send(updateRoleDto)
        .expect(401);

      expectErrorMessage(response);
    });

    it('should return 403 error if a non-super-admin tries to update a role', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch(`/roles/${roleForUser.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .send(updateRoleDto)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 404 error if the role does not exist', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .patch('/roles/9999')
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .send(updateRoleDto)
        .expect(404);

      expectErrorMessage(response);
    });
  });

  describe('deleteRole (DELETE /roles/:id)', () => {
    let createdRole: Role = null;

    beforeEach(async (): Promise<void> => {
      // Создаем тестовую роль
      createdRole = await createRole(roleRepository, RoleType.MODERATOR, 'Moderator role with limited permissions');
    });

    it('should delete role successfully (204 No Content)', async (): Promise<void> => {
      await request(app.getHttpServer())
        .delete(`/roles/${createdRole.id}`)
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(204);

      const deletedRole = await roleRepository.findOne({ where: { id: createdRole.id } });
      expect(deletedRole).toBeNull();
    });

    it('should return 401 error if user is not authenticated', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/roles/${createdRole.id}`)
        .expect(401);

      expectErrorMessage(response);
    });

    it('should return 403 error if a non-super-admin tries to delete a role', async (): Promise<void> => {
      const response = await request(app.getHttpServer())
        .delete(`/roles/${createdRole.id}`)
        .set('Authorization', `Bearer ${accessTokenForAdmin}`)
        .expect(403);

      expectErrorMessage(response);
    });

    it('should return 404 error if the role does not exist', async (): Promise<void> => {
      const response =  await request(app.getHttpServer())
        .delete('/roles/9999')
        .set('Authorization', `Bearer ${accessTokenForSuperAdmin}`)
        .expect(404);

      expectErrorMessage(response);
    });
  });
});
