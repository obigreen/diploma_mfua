import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UserService } from '../../user.service';
import { EmailConfirmationService } from '../../email-confirmation.service';
import { CodeType, EmailConfirmation } from '../../../domain/email-confirmation';
import { User } from '../../../domain/user';
import { SetNewPasswordDto } from '../../../api/input-dto/set-new-password.dto';

export class SetNewPasswordCommand {
  constructor(public readonly dto: SetNewPasswordDto) {}
}

@CommandHandler(SetNewPasswordCommand)
export class SetNewPasswordUseCase implements ICommandHandler<SetNewPasswordCommand> {
  constructor(
    private readonly userService: UserService,
    private readonly emailConfirmationService: EmailConfirmationService
  ) {}

  async execute(command: SetNewPasswordCommand): Promise<void> {
    const { dto } = command;

    // Находим пользователя по коду восстановления
    const emailConfirmation: EmailConfirmation = await this.emailConfirmationService.findByRecoveryCode(dto.recoveryCode);

    // Достаем пользователя
    const user: User = emailConfirmation.user;

    // Обновляем пароль
    await this.userService.createNewPassword(user, dto.newPassword);

    // Очищаем поле recovery_code в email_confirmation
    await this.emailConfirmationService.clearEmailConfirmationInfo(emailConfirmation, CodeType.RECOVERY);
  }
}
