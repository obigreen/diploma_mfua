import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res, UseGuards } from '@nestjs/common';
import { CreateUserDto } from './input-dto/create-user.dto';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { LoginUserDto } from './input-dto/login-user.dto';
import { Request, Response } from 'express';
import { ConfirmRegistrationDto } from './input-dto/confirm-registration.dto';
import { ResendConfirmationCodeDto } from './input-dto/resend-confirmation-code.dto';
import { ExtractUserFromRequest } from '../../../core/decorators/extract-user-from-request';
import { UserContextDto } from '../guards/user-context-dto';
import { JwtAuthGuard } from '../guards/bearer/jwt-auth.guard';
import { MeViewDto } from './view-dto/me.view-dto';
import { RefreshTokenGuard } from '../guards/bearer/refresh-token.guard';
import { SetNewPasswordDto } from './input-dto/set-new-password.dto';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { LoginResponseDto } from './view-dto/login.view-dto';
import { ErrorMessageViewDto } from './view-dto/error-message.view-dto';
import { RegisterUserCommand } from '../application/commands/auth/register-user.use-case';
import { LoginUserCommand } from '../application/commands/auth/login-user.use-case';
import { ConfirmRegistrationCommand } from '../application/commands/auth/confirm-registration.use-case';
import { ResendConfirmationCodeCommand } from '../application/commands/auth/resend-confirmation-code.use-case';
import { PasswordRecoveryCommand } from '../application/commands/auth/password-recovery.use-case';
import { SetNewPasswordCommand } from '../application/commands/auth/set-new-password.use-case';
import { GetUserDetailsQuery } from '../application/queries/auth/get-user-details.use-case';
import { RefreshTokenResponseDto } from './view-dto/refreshTokenResponseDto';
import { RefreshTokenCommand } from '../application/commands/auth/refresh-token.use-case';
import { LogoutUserCommand } from '../application/commands/auth/logout-user.use-case';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}

  @ApiOperation({
    summary: 'User registration',
    description:
      'Registers a new user in the system. An email with a confirmation code will be sent to the provided email address.'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Input data is accepted. A confirmation email has been sent to the provided email address.'
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'The input data is incorrect (e.g., a user with the given email or username already exists).',
    type: [ErrorMessageViewDto]
  })
  @Post('registration')
  @HttpCode(HttpStatus.NO_CONTENT)
  registration(@Body() dto: CreateUserDto): Promise<void> {
    return this.commandBus.execute(new RegisterUserCommand(dto));
  }

  @ApiOperation({
    summary: 'User login',
    description:
      'Authenticates the user and returns an access token (JWT) in the response body, and a refresh token (JWT) in an HTTP-only secure cookie.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description:
      'Successful authentication. Returns JWT accessToken (expires in 10 seconds) in the response body and a JWT refreshToken in an HTTP-only secure cookie.',
    type: LoginResponseDto
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid login credentials or incorrect input data (e.g., wrong email/username or password).',
    type: [ErrorMessageViewDto]
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'The user is not authorized to log in due to invalid credentials.'
  })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginUserDto,
    @Req() req: Request,
    @Res({ passthrough: true }) response: Response
  ): Promise<{ accessToken: string }> {
    const ip: string = req.ip || 'Unknown IP';
    const name: string = req.headers['user-agent'] || 'Unknown Device';
    // Получаем пару токенов
    const { accessToken, refreshToken } = await this.commandBus.execute(new LoginUserCommand(dto, ip, name));
    // Устанавливаем refreshToken в cookie и возвращаем accessToken в ответе
    response.cookie('refreshToken', refreshToken, { httpOnly: true, secure: true, sameSite: 'strict' });
    return { accessToken: accessToken };
  }

  @ApiOperation({
    summary: 'Confirm user registration',
    description:
      'Verifies the email confirmation code and activates the user account. If the code is invalid, expired, or already used, an error is returned.'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'The email has been successfully verified, and the account is now activated.'
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'The confirmation code is incorrect, expired, or has already been applied.'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'The confirmation code is not found.',
    type: [ErrorMessageViewDto]
  })
  @Post('registration-confirmation')
  @HttpCode(HttpStatus.NO_CONTENT)
  async confirmRegistration(@Body() dto: ConfirmRegistrationDto): Promise<void> {
    await this.commandBus.execute(new ConfirmRegistrationCommand(dto));
  }

  @ApiOperation({
    summary: 'Resend email confirmation code',
    description:
      'Sends a new email confirmation code to the specified email if the previous one was lost or expired. This allows users to complete their registration process.'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'A new confirmation code has been sent successfully.'
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'The provided email does not exist, or the account is already confirmed.',
    type: [ErrorMessageViewDto]
  })
  @Post('registration-email-resending')
  @HttpCode(HttpStatus.NO_CONTENT)
  async resendConfirmationCode(@Body() dto: ResendConfirmationCodeDto): Promise<void> {
    await this.commandBus.execute(new ResendConfirmationCodeCommand(dto));
  }

  @ApiOperation({
    summary: 'Request password recovery',
    description:
      'Sends a password recovery email with a unique reset code. Users can use this code to set a new password.'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'A password recovery email has been sent successfully.'
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'The provided email does not exist in the system.',
    type: [ErrorMessageViewDto]
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('password-recovery')
  async passwordRecovery(@Body() dto: ResendConfirmationCodeDto): Promise<void> {
    await this.commandBus.execute(new PasswordRecoveryCommand(dto));
  }

  @ApiOperation({
    summary: 'Set a new password',
    description:
      "Allows users to set a new password using a valid recovery code received via email. If the code is valid, the user's password will be updated."
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'The password has been successfully updated.'
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'If the recovery code is incorrect, expired, or already used.',
    type: [ErrorMessageViewDto]
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('new-password')
  async setNewPassword(@Body() dto: SetNewPasswordDto): Promise<void> {
    await this.commandBus.execute(new SetNewPasswordCommand(dto));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get current user profile',
    description:
      'Returns details about the currently authenticated user based on the access token provided in the request.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User details successfully retrieved.',
    type: MeViewDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated or access token is missing/invalid.',
    type: [ErrorMessageViewDto]
  })
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@ExtractUserFromRequest() user: UserContextDto): Promise<MeViewDto> {
    return await this.queryBus.execute(new GetUserDetailsQuery(user.userId));
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Refresh access token',
    description:
      'Generates a new access token using the provided refresh token. A new refresh token is also issued and stored in the cookie.'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'A new access token is successfully generated and returned in the response.',
    type: RefreshTokenResponseDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'No refresh token provided or the refresh token is invalid or expired.'
  })
  @UseGuards(RefreshTokenGuard)
  @Post('refresh-token')
  @HttpCode(HttpStatus.OK)
  async refreshToken(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<RefreshTokenResponseDto> {
    // Получаем новую пару токенов
    const { accessToken, refreshToken } = await this.commandBus.execute(
      new RefreshTokenCommand(req.cookies.refreshToken)
    );
    // Устанавливаем новый refreshToken в cookie и возвращаем accessToken в ответе
    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: true, sameSite: 'strict' });
    return { accessToken };
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Logout user',
    description: 'Logs out the authenticated user by invalidating their refresh token and clearing it from cookies.'
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'User successfully logged out. The refresh token is removed from cookies.'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'No refresh token provided or the refresh token is invalid.'
  })
  @UseGuards(RefreshTokenGuard)
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<void> {
    // Получаем refreshToken и выполняем выход из системы
    const refreshToken = req.cookies?.refreshToken;
    await this.commandBus.execute(new LogoutUserCommand(refreshToken));
    // Очищаем cookie от refreshToken
    res.clearCookie('refreshToken', { httpOnly: true, secure: true, sameSite: 'strict' });
  }
}
