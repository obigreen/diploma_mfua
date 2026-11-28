import { InjectRepository } from '@nestjs/typeorm';
import { CodeType, EmailConfirmation } from '../domain/email-confirmation';
import { Repository } from 'typeorm';

export class EmailConfirmationRepository {
  constructor(
    @InjectRepository(EmailConfirmation)
    private readonly repository: Repository<EmailConfirmation>
  ) {}

  async save(emailConfirmation: EmailConfirmation): Promise<EmailConfirmation> {
    return await this.repository.save(emailConfirmation);
  }

  async findByConfirmationCode(code: string): Promise<EmailConfirmation | null> {
    return await this.repository
      .createQueryBuilder('emailConfirmation')
      .leftJoinAndSelect('emailConfirmation.user', 'user')
      .where('emailConfirmation.confirmation_code = :code', { code })
      .getOne();
  }

  async findByRecoveryCode(code: string): Promise<EmailConfirmation | null> {
    return await this.repository
      .createQueryBuilder('emailConfirmation')
      .leftJoinAndSelect('emailConfirmation.user', 'user')
      .where('emailConfirmation.recovery_code = :code', { code })
      .getOne();
  }

  async findByUserId(userId: number): Promise<EmailConfirmation | null> {
    const confirmation = CodeType.CONFIRMATION;
    return await this.repository
      .createQueryBuilder('emailConfirmation')
      .where('emailConfirmation.user_id = :userId', { userId })
      .andWhere('emailConfirmation.code_type = :confirmation', { confirmation })
      .getOne();
  }
}
