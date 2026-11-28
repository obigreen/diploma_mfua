import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UserService } from '../../user.service';
import { EmailConfirmationService } from '../../email-confirmation.service';
import { EmailService } from '../../../../notification/email.service';
import { User } from '../../../domain/user';
import { ResendConfirmationCodeDto } from '../../../api/input-dto/resend-confirmation-code.dto';

export class PasswordRecoveryCommand {
  constructor(public readonly dto: ResendConfirmationCodeDto) {}
}

@CommandHandler(PasswordRecoveryCommand)
export class PasswordRecoveryUseCase implements ICommandHandler<PasswordRecoveryCommand> {
  constructor(
    private readonly userService: UserService,
    private readonly emailConfirmationService: EmailConfirmationService,
    private readonly emailService: EmailService
  ) {}

  async execute(command: PasswordRecoveryCommand): Promise<void> {
    const { dto } = command;

    // Находим пользователя по email
    const user: User = await this.userService.doesExistByEmail(dto.email);

    // Генерируем код для восстановления пароля
    const recoveryCode: string = await this.emailConfirmationService.createRecoveryCode(user);

    // Отправляем письмо на почту с кодом для восстановления пароля
    return await this.emailService.sendConfirmationEmail(user.email, recoveryCode);
  }
}
