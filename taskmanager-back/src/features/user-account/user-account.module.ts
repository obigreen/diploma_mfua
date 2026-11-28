import { Module } from '@nestjs/common';
import { UserController } from './api/user.controller';
import { UserService } from './application/user.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './domain/user';
import { CqrsModule } from '@nestjs/cqrs';
import { UserQueryRepository } from './infrastructure/query/user.query-repository';
import { UserRepository } from './infrastructure/user.repository';
import { CryptoService } from '../../utils/crypto.service';
import { AuthController } from './api/auth.controller';
import { AuthService } from './application/auth.service';
import { JwtTokenService } from '../../utils/jwt-token.service';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { EmailService } from '../notification/email.service';
import { ConfirmationService } from '../../utils/confirmation.service';
import { EmailConfirmation } from './domain/email-confirmation';
import { EmailConfirmationService } from './application/email-confirmation.service';
import { EmailConfirmationRepository } from './infrastructure/email-confirmation.repository';
import { Role } from './domain/role';
import { Device } from './domain/device';
import { DeviceController } from './api/device.controller';
import { DeviceService } from './application/device.service';
import { DeviceRepository } from './infrastructure/device.repository';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './guards/bearer/jwt.strategy';
import { DeviceQueryRepository } from './infrastructure/query/device.query-repository';
import { RoleController } from './api/role.controller';
import { RoleService } from './application/role.service';
import { RoleRepository } from './infrastructure/role.repository';
import { RoleQueryRepository } from './infrastructure/query/role.query-repository';
import { CreateUserUseCase } from './application/commands/user/create-user.use-case';
import { GetUserByIdUseCase } from './application/queries/user/get-user-by-id.use-case';
import { UpdateUserUseCase } from './application/commands/user/update-user.use-case';
import { GetAllUsersUseCase } from './application/queries/user/get-all-users.use-case';
import { ArchiveUserUseCase } from './application/commands/user/archive-user.use-case';
import { RestoreUserUseCase } from './application/commands/user/restore-user.use-case';
import { DeleteUserUseCase } from './application/commands/user/delete-user.use-case';
import { UpdateUserRoleUseCase } from './application/commands/user/update-user-role.use-case';
import { GetRoleByIdUseCase } from './application/queries/role/get-role-by-id.use-case';
import { GetAllRolesUseCase } from './application/queries/role/get-all-roles.use-case';
import { CreateRoleUseCase } from './application/commands/role/create-role.use-case';
import { UpdateRoleUseCase } from './application/commands/role/update-role.use-case';
import { DeleteRoleByIdUseCase } from './application/commands/role/delete-role-by-id.use-case';
import { GetUserDeviceUseCase } from './application/queries/device/get-user-device.use-case';
import { DeleteDeviceByIdUseCase } from './application/commands/device/delete-device-by-id.use-case';
import {
  DeleteAllDevicesExceptCurrentUseCase
} from './application/commands/device/delete-all-devices-except-current.use-case';
import { RegisterUserUseCase } from './application/commands/auth/register-user.use-case';
import { LoginUserUseCase } from './application/commands/auth/login-user.use-case';
import { ConfirmRegistrationUseCase } from './application/commands/auth/confirm-registration.use-case';
import { ResendConfirmationCodeUseCase } from './application/commands/auth/resend-confirmation-code.use-case';
import { PasswordRecoveryUseCase } from './application/commands/auth/password-recovery.use-case';
import { SetNewPasswordUseCase } from './application/commands/auth/set-new-password.use-case';
import { GetUserDetailsUseCase } from './application/queries/auth/get-user-details.use-case';
import { RefreshTokenUseCase } from './application/commands/auth/refresh-token.use-case';
import { LogoutUserUseCase } from './application/commands/auth/logout-user.use-case';

const useCases = [
  // user
  GetUserByIdUseCase,
  GetAllUsersUseCase,
  CreateUserUseCase,
  UpdateUserUseCase,
  ArchiveUserUseCase,
  RestoreUserUseCase,
  DeleteUserUseCase,
  UpdateUserRoleUseCase,
  // role
  GetRoleByIdUseCase,
  GetAllRolesUseCase,
  CreateRoleUseCase,
  UpdateRoleUseCase,
  DeleteRoleByIdUseCase,
  // device
  GetUserDeviceUseCase,
  DeleteAllDevicesExceptCurrentUseCase,
  DeleteDeviceByIdUseCase,
  // auth
  RegisterUserUseCase,
  LoginUserUseCase,
  ConfirmRegistrationUseCase,
  ResendConfirmationCodeUseCase,
  PasswordRecoveryUseCase,
  SetNewPasswordUseCase,
  GetUserDetailsUseCase,
  RefreshTokenUseCase,
  LogoutUserUseCase
];

@Module({
  imports: [
    TypeOrmModule.forFeature([User, EmailConfirmation, Role, Device]),
    CqrsModule,
    PassportModule,
    JwtModule.register({
      secret: 'your_access_token_secret',
      signOptions: { expiresIn: '10h' }
    })
  ],
  controllers: [UserController, AuthController, DeviceController, RoleController],
  providers: [
    JwtStrategy,
    UserService,
    UserRepository,
    CryptoService,
    UserQueryRepository,
    EmailService,
    JwtTokenService,
    AuthService,
    JwtService,
    ConfirmationService,
    EmailConfirmationRepository,
    DeviceRepository,
    DeviceService,
    DeviceQueryRepository,
    RoleService,
    RoleRepository,
    RoleQueryRepository,
    EmailConfirmationService,
    ...useCases
  ],
  exports: [UserService, UserRepository, JwtModule]
})
export class UserAccountModule {}
