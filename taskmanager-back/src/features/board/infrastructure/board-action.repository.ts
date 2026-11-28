import { InjectRepository } from '@nestjs/typeorm';
import { BoardAction } from '../domain/board-action';
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';

@Injectable()
export class BoardActionRepository {
  constructor(
    @InjectRepository(BoardAction)
    private readonly repository: Repository<BoardAction>,
  ) {
  }

  /**
   * Сохраняет действие, связанное с доской.
   *
   * @param action - Объект действия.
   *
   * @returns Промис, который разрешается сохранённым объектом 'BoardAction'.
   */
  async save(action: BoardAction): Promise<BoardAction> {
    return await this.repository.save(action);
  }
}