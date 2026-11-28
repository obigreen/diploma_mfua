import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from 'typeorm';
import { Board } from './board';

@Entity()
export class InviteLink {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  invite_code: string;

  @Column({ type: 'timestamp' })
  expiration_date: Date;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  // Связь с Board
  @OneToOne(() => Board, board => board.inviteLink, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'board_id' })
  board: Board;
}
