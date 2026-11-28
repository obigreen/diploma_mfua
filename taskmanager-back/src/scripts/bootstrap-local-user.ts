import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppModule } from '../app.module';
import { UserService } from '../features/user-account/application/user.service';
import { Role, RoleType } from '../features/user-account/domain/role';
import { User } from '../features/user-account/domain/user';

async function bootstrapLocalUser(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const config = app.get(ConfigService);
    const firstName = config.get<string>('BOOTSTRAP_FIRST_NAME');
    const lastName = config.get<string>('BOOTSTRAP_LAST_NAME');
    const username = config.get<string>('BOOTSTRAP_USERNAME');
    const email = config.get<string>('BOOTSTRAP_EMAIL');
    const password = config.get<string>('BOOTSTRAP_PASSWORD');
    const missing = [
      ['BOOTSTRAP_FIRST_NAME', firstName],
      ['BOOTSTRAP_LAST_NAME', lastName],
      ['BOOTSTRAP_USERNAME', username],
      ['BOOTSTRAP_EMAIL', email],
      ['BOOTSTRAP_PASSWORD', password]
    ]
      .filter(([, value]) => !value?.trim())
      .map(([name]) => name);

    if (missing.length) {
      throw new Error(`Set these values in .development.env: ${missing.join(', ')}`);
    }
    if (password.length < 6) {
      throw new Error('BOOTSTRAP_PASSWORD must contain at least 6 characters.');
    }

    const userRepository = app.get<Repository<User>>(getRepositoryToken(User));
    const existingUser = await userRepository.findOne({ where: [{ email }, { username }] });
    if (existingUser) {
      throw new Error('That username or email already exists. No account was changed.');
    }

    const roleRepository = app.get<Repository<Role>>(getRepositoryToken(Role));
    const userRole = await roleRepository.findOneBy({ name: RoleType.USER });
    if (!userRole) {
      await roleRepository.save(
        roleRepository.create({ name: RoleType.USER, description: 'Default application user' })
      );
    }

    const userService = app.get(UserService);
    await userService.createUser({ firstName, lastName, username, email, password }, true);
    console.log(`Created confirmed local user: ${username}`);
  } finally {
    await app.close();
  }
}

bootstrapLocalUser().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
