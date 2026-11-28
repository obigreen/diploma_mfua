import {
  Entity,
  Column,
  ManyToOne,
  PrimaryGeneratedColumn,
  JoinColumn,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn
} from 'typeorm';
import { Board } from './board';
import { BoardCard } from './board-card';
import { BoardAction } from './board-action';

@Entity()
export class BoardColumn {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column()
  order: number;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at?: Date | null;

  // Связь с Board
  @ManyToOne(() => Board, board => board.board_columns, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'board_id' })
  board: Board;

  // Связь с BoardCard
  @OneToMany(() => BoardCard, boardCard => boardCard.board_column)
  board_cards: BoardCard[];

  // Связь с BoardAction
  @OneToMany(() => BoardAction, boardAction => boardAction.user)
  board_actions: BoardAction[];
}
