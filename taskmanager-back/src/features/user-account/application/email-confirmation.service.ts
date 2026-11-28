import { Injectable } from '@nestjs/common';
import { EmailConfirmationRepository } from '../infrastructure/email-confirmation.repository';
import { CodeType, EmailConfirmation } from '../domain/email-confirmation';
import { ConfirmationService } from '../../../utils/confirmation.service';
import { User } from '../domain/user';
import { BadRequestDomainException, NotFoundDomainException } from '../../../exeptions/domain-exceptions';
import { isExpirationDatePassed } from '../../../utils/date-utils';

@Injectable()
export class EmailConfirmationService {
  constructor(
    private readonly emailConformationRepository: EmailConfirmationRepository,
    private readonly confirmationService: ConfirmationService
  ) {}

  async createConfirmationCode(user: User): Promise<string> {
    // Генирируем код подтверждения и дату его протухания
    const { confirmationCode, expirationDate } = this.confirmationService.generateConfirmationCode();

    // Маппинг данных из команды в сущность
    const emailConfirmation: EmailConfirmation = new EmailConfirmation();
    emailConfirmation.user = user;
    emailConfirmation.code_type = CodeType.CONFIRMATION;
    emailConfirmation.confirmation_code = confirmationCode;
    emailConfirmation.expiration_date = expirationDate;

    // Обновляем данные
    await this.emailConformationRepository.save(emailConfirmation);

    // Возвращаем код подтверждения
    return confirmationCode;
  }

  async createRecoveryCode(user: User): Promise<string> {
    // Генирируем код подтверждения и дату его протухания
    const { recoveryCode, expirationDate } = this.confirmationService.generateRecoveryCode();

    // Маппинг данных из команды в сущность
    const emailConfirmation: EmailConfirmation = new EmailConfirmation();
    emailConfirmation.user = user;
    emailConfirmation.code_type = CodeType.RECOVERY;
    emailConfirmation.recovery_code = recoveryCode;
    emailConfirmation.expiration_date = expirationDate;

    // Обновляем данные
    await this.emailConformationRepository.save(emailConfirmation);

    // Возвращаем код подтверждения
    return recoveryCode;
  }

  async updateConfirmationCode(emailConfirmation: EmailConfirmation): Promise<string> {
    // Генирируем код подтверждения и дату его протухания
    const { confirmationCode, expirationDate } = this.confirmationService.generateConfirmationCode();

    // Обновляем данные для кода подтверждения
    emailConfirmation.confirmation_code = confirmationCode;
    emailConfirmation.expiration_date = expirationDate;

    // Обновляем данные
    await this.emailConformationRepository.save(emailConfirmation);

    // Возвращаем код подтверждения
    return confirmationCode;
  }

  async findByConfirmationCode(code: string): Promise<EmailConfirmation> {
    // Находим запись emailConfirmation вместе с сущностью user
    const emailConfirmation: EmailConfirmation | null =
      await this.emailConformationRepository.findByConfirmationCode(code);
    if (!emailConfirmation) {
      throw new NotFoundDomainException('Confirmation code not found', 'code');
    }

    // Если запись emailConfirmation, ее тип 'confirmation' и срок действия вышел, то прокидываем ошибку
    if (
      emailConfirmation.code_type === CodeType.CONFIRMATION &&
      isExpirationDatePassed(emailConfirmation.expiration_date as Date)
    ) {
      throw new BadRequestDomainException('Confirmation code verification period has expired', 'code');
    }

    // Возвращаем запись
    return emailConfirmation;
  }

  async findByRecoveryCode(code: string): Promise<EmailConfirmation> {
    // Находим запись emailConfirmation вместе с сущностью user
    const emailConfirmation: EmailConfirmation | null = await this.emailConformationRepository.findByRecoveryCode(code);
    if (!emailConfirmation) {
      throw new BadRequestDomainException('Invalid recovery code', 'code');
    }

    // Если запись emailConfirmation, ее тип 'recovery' и срок действия вышел, то прокидываем ошибку
    if (
      emailConfirmation.code_type === CodeType.RECOVERY &&
      isExpirationDatePassed(emailConfirmation.expiration_date as Date)
    ) {
      throw new BadRequestDomainException('Confirmation code verification period has expired', 'code');
    }

    // Возвращаем запись
    return emailConfirmation;
  }

  async findEmailConfirmationByUserid(userId): Promise<EmailConfirmation> {
    // Находим запись confirmationEmail и возвращаем ее, если она существует, иначе - кидаем ошибку
    const confirmationEmail: EmailConfirmation = await this.emailConformationRepository.findByUserId(userId);
    if (!confirmationEmail) {
      throw new NotFoundDomainException('Not found', 'email');
    }

    return confirmationEmail;
  }

  async clearEmailConfirmationInfo(emailConfirmation: EmailConfirmation, type: string): Promise<void> {
    // Перезаписываем значение confirmation_code/recovery_code на null, т.к. регистрация/смена пароля завершена
    if (type === CodeType.CONFIRMATION) {
      emailConfirmation.confirmation_code = null;
    } else if (type === CodeType.RECOVERY) {
      emailConfirmation.recovery_code = null;
    }

    await this.emailConformationRepository.save(emailConfirmation);
  }
}
