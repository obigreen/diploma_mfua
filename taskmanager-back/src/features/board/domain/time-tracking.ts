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
import { Board } from './board';

@Entity()
export class TimeTracking {
  @PrimaryGeneratedColumn()
  id: number;

  // Связь с Board
  @ManyToOne(() => Board, board => board.time_trackings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'board_id' })
  board: Board;

  // Связь с BoardCard
  @ManyToOne(() => BoardCard, card => card.time_trackings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'board_card_id' })
  board_card: BoardCard;

  // Связь с User
  @ManyToOne(() => User, user => user.time_trackings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'date' })
  date: string;

  @Column('interval', { default: '0' })
  total_time: string;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;
}
