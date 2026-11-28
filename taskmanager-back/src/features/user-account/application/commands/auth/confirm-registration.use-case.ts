import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UserService } from '../../user.service';
import { EmailConfirmationService } from '../../email-confirmation.service';
import { CodeType, EmailConfirmation } from '../../../domain/email-confirmation';
import { User } from '../../../domain/user';
import { BadRequestDomainException } from '../../../../../exeptions/domain-exceptions';
import { ConfirmRegistrationDto } from '../../../api/input-dto/confirm-registration.dto';

export class ConfirmRegistrationCommand {
  constructor(public readonly dto: ConfirmRegistrationDto) {}
}

@CommandHandler(ConfirmRegistrationCommand)
export class ConfirmRegistrationUseCase implements ICommandHandler<ConfirmRegistrationCommand> {
  constructor(
    private readonly userService: UserService,
    private readonly emailConfirmationService: EmailConfirmationService
  ) {}

  async execute(command: ConfirmRegistrationCommand): Promise<void> {
    const { dto } = command;

    // Находим пользователя по коду подтверждения
    const emailConfirmation: EmailConfirmation = await this.emailConfirmationService.findByConfirmationCode(dto.code);

    // Находим пользователя по коду подтверждения
    const user: User = emailConfirmation.user;

    // Проверяем, подтверждён ли email
    if (user.is_confirmed) {
      throw new BadRequestDomainException('Email is already confirmed', 'email');
    }

    // Подтверждаем профиль пользователя: is_confirmed = true
    await this.userService.confirmRegistration(user);

    // Очищаем поле confirmation_code в email_confirmation
    await this.emailConfirmationService.clearEmailConfirmationInfo(emailConfirmation, CodeType.CONFIRMATION);
  }
}
