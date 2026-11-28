import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';

@Injectable()
export class ConfirmationService {
  /**
   * Генерация кода подтверждения
   * @returns объект с confirmationCode и expirationDate
   */
  generateConfirmationCode(): { confirmationCode: string; expirationDate: Date } {
    const confirmationCode: string = randomUUID();
    const expirationDate: Date = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return { confirmationCode, expirationDate };
  }

  /**
   * Генерация кода для восстановления пароля
   * @returns объект с recoveryCode и expirationDate
   */
  generateRecoveryCode(): { recoveryCode: string; expirationDate: Date } {
    const recoveryCode: string = randomUUID();
    const expirationDate: Date = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return { recoveryCode, expirationDate };
  }

  /**
   * Генерация инвайт-кода
   * @returns объект с inviteCode и expirationDate
   */
  generateInviteCode(): { inviteCode: string; expirationDate: Date } {
    const inviteCode: string = randomUUID(); // Генерация уникального токена
    const expirationDate: Date = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 дней
    return { inviteCode, expirationDate };
  }
}
