import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from 'typeorm';
import { User } from '../../user-account/domain/user';
import { Board } from './board';
import { BoardCard } from './board-card';

export enum BoardActionType {
  // card
  CREATE_CARD = 'create_card',
  UPDATE_CARD_TITLE = 'update_card_title',
  UPDATE_CARD_DESCRIPTION = 'update_card_description',
  UPDATE_CARD_DUE_DATE = 'update_card_due_date',
  UPDATE_CARD_PRIORITY = 'update_card_priority',
  MOVE_CARD_TO_COLUMN = 'move_card_to_column',
  ARCHIVE_CARD = 'archive_card',
  RESTORE_CARD = 'restore_card',
  DELETE_CARD = 'delete_card',
  ATTACH_USER_TO_CARD = 'attach_user_to_card',
  REMOVE_USER_FROM_CARD = 'remove_user_from_card',
  SELF_ATTACH_TO_CARD = 'self_attach_to_card',
  SELF_REMOVE_FROM_CARD = 'self_remove_from_card'
}

@Entity()
export class BoardAction {
  @PrimaryGeneratedColumn()
  id: number;

  // Связь с User
  @ManyToOne(() => User, user => user.board_actions, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'user_id' })
  user: User; // Инициатор действия

  // Связь с User
  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'target_user_id' })
  targetUser: User; // Пользователь, над которым произведено действие (если применимо)

  // Связь с Board
  @ManyToOne(() => Board, board => board.board_actions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'board_id' })
  board: Board;

  // Связь с BoardCard
  @ManyToOne(() => BoardCard, boardCard => boardCard.board_actions, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'board_card_id' })
  board_card: BoardCard;

  @Column({ type: 'enum', enum: BoardActionType })
  action_type: BoardActionType;

  @Column({ type: 'text' })
  details: string;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;
}
