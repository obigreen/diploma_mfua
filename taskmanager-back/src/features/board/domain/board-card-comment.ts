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
import { BoardCard } from './board-card';

@Entity()
export class BoardCardComment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  text: string;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;

  // Связь с BoardCard
  @ManyToOne(() => BoardCard, boardCard => boardCard.board_card_comments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'board_card_id' })
  board_card: BoardCard;

  // Связь с User
  @ManyToOne(() => User, user => user.board_card_comments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
