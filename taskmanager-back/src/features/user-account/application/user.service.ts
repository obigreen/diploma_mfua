import { Injectable } from '@nestjs/common';
import { UserRepository } from '../infrastructure/user.repository';
import { User } from '../domain/user';
import { CryptoService } from '../../../utils/crypto.service';
import { CreateUserDto } from '../api/input-dto/create-user.dto';
import {
  BadRequestDomainException,
  NotFoundDomainException,
  UnauthorizedDomainException
} from '../../../exeptions/domain-exceptions';
import { PartialUpdateUserDto } from '../api/input-dto/partial-update-user.dto';
import { UserDto } from '../dto/user.dto';
import { RoleType } from '../domain/role';
import { EmailConfirmationService } from './email-confirmation.service';
import { RoleRepository } from '../infrastructure/role.repository';

/**
 * Сервис для управления пользователями.
 */
@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly roleRepository: RoleRepository,
    private readonly emailConfirmationService: EmailConfirmationService,
    private readonly cryptoService: CryptoService
  ) {}

  async createUser(dto: CreateUserDto, isAdmin?: boolean): Promise<number> {
    // Проверяем, существует ли пользователь с таким email и username
    await this.validateEmailAndUsername(dto.email, dto.username);

    // Хэшируем пароль
    const passwordHash: string = await this.cryptoService.createPasswordHash(dto.password);

    // Создаем нового пользователя
    const user: User = new User();
    user.first_name = dto.firstName;
    user.last_name = dto.lastName;
    user.username = dto.username;
    user.email = dto.email;
    user.password_hash = passwordHash;
    // Находим роль 'user' и устанавливаем пользователю
    user.role = await this.roleRepository.findByName(RoleType.USER);

    // Если пользователя создает администратор, то аккаунт пользователя подтверждается автоматически
    if (isAdmin) {
      user.is_confirmed = true;
    }

    // Создаем пользователя и возвращаем его id
    const newUser: User = await this.userRepository.save(user);
    return newUser.id;
  }

  async updateUser(user: User, userDto?: PartialUpdateUserDto): Promise<void> {
    const updatedUser: User = UserDto.mapDtoToEntity(user, userDto);

    await this.userRepository.save(updatedUser);
  }

  /**
   * Проверяет существование пользователя по его идентификатору.
   * Если пользователь не найден, выбрасывает исключение.
   *
   * @param userId - Идентификатор пользователя.
   * @param fromArchive - Флаг, указывающий, следует ли искать пользователя среди архивных записей (по умолчанию 'false').
   *
   * @returns Промис, который разрешается объектом 'User', если пользователь найден.
   * @throws {NotFoundDomainException} Если пользователь с указанным идентификатором не найден.
   */
  async doesExist(userId: number, fromArchive: boolean = false): Promise<User> {
    const user: User | null = await this.userRepository.findById(userId, fromArchive);
    if (!user) {
      throw new NotFoundDomainException('User not found');
    }

    return user;
  }

  async doesExistByEmail(email: string): Promise<User> {
    const user: User | null = await this.userRepository.findByEmailOrUsername(email);
    if (!user) {
      throw new BadRequestDomainException('User with a such email not found', 'email');
    }

    return user;
  }

  async validateEmailAndUsername(email: string, username: string): Promise<void> {
    const existsUserByEmail: User | null = await this.userRepository.findByEmailOrUsername(email);
    if (existsUserByEmail) {
      throw new BadRequestDomainException('User with the same email already exists', 'email');
    }

    const existsUserByUsername: User | null = await this.userRepository.findByEmailOrUsername(username);
    if (existsUserByUsername) {
      throw new BadRequestDomainException('User with the same username already exists', 'username');
    }
  }

  async validateUsername(username: string): Promise<void> {
    const existsUserByUsername: User | null = await this.userRepository.findByEmailOrUsername(username);
    if (existsUserByUsername) {
      throw new BadRequestDomainException('User with the same username already exists', 'username');
    }
  }

  async checkCredentials(loginOrEmail: string, password: string): Promise<User> {
    // Проверяем существует ли пользователь с указанным loginOrEmail
    const user: User | null = await this.userRepository.findByEmailOrUsername(loginOrEmail);
    if (!user) {
      throw new UnauthorizedDomainException('Wrong login or email', 'loginOrEmail');
    }

    // Если пользователь найден, проверяем пароль
    const isPasswordCorrect = await this.cryptoService.comparePasswords(password, user.password_hash);
    if (!isPasswordCorrect) {
      throw new UnauthorizedDomainException('Wrong password', 'password');
    }

    // Если все данные верны, возвращаем пользователя
    return user;
  }

  async confirmRegistration(user: User): Promise<void> {
    user.is_confirmed = true;
    await this.userRepository.save(user);
  }

  async createNewPassword(user: User, newPassword: string): Promise<void> {
    user.password_hash = await this.cryptoService.createPasswordHash(newPassword);
    await this.userRepository.save(user);
  }
}
