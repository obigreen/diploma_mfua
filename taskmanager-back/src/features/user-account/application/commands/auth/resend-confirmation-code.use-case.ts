import { ResendConfirmationCodeDto } from '../../../api/input-dto/resend-confirmation-code.dto';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UserService } from '../../user.service';
import { EmailConfirmationService } from '../../email-confirmation.service';
import { ConfirmationService } from '../../../../../utils/confirmation.service';
import { EmailService } from '../../../../notification/email.service';
import { User } from '../../../domain/user';
import { BadRequestDomainException } from '../../../../../exeptions/domain-exceptions';
import { EmailConfirmation } from '../../../domain/email-confirmation';

export class ResendConfirmationCodeCommand {
  constructor(public readonly dto: ResendConfirmationCodeDto) {}
}

@CommandHandler(ResendConfirmationCodeCommand)
export class ResendConfirmationCodeUseCase implements ICommandHandler<ResendConfirmationCodeCommand> {
  constructor(
    private readonly userService: UserService,
    private readonly emailConfirmationService: EmailConfirmationService,
    private readonly confirmationService: ConfirmationService,
    private readonly emailService: EmailService
  ) {}

  async execute(command: ResendConfirmationCodeCommand): Promise<void> {
    const { dto } = command;

    // Находим пользователя по email
    const user: User = await this.userService.doesExistByEmail(dto.email);

    // Проверяем, подтверждён ли email
    if (user.is_confirmed) {
      throw new BadRequestDomainException('Email is already confirmed', 'email');
    }

    // Находим запись confirmationEmail по id пользователя и обновляем код с датой его протухания
    const confirmationEmail: EmailConfirmation = await this.emailConfirmationService.findEmailConfirmationByUserid(
      user.id
    );
    const confirmationCode: string = await this.emailConfirmationService.updateConfirmationCode(confirmationEmail);

    // Отправляем email с новым кодом подтверждения
    await this.emailService.sendConfirmationEmail(user.email, confirmationCode);
  }
}
