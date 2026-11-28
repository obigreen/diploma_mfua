import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from 'typeorm';
import { BoardCardMember } from './board-card-member';
import { User } from '../../user-account/domain/user';
import { BoardColumn } from './board-column';
import { BoardCardSubscriber } from './board-card-subscriber';
import { BoardCardComment } from './board-card-comment';
import { BoardAction } from './board-action';
import { TimeTracking } from './time-tracking';

export enum CardPriorityType {
  NONE = 'none',
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

@Entity()
export class BoardCard {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ nullable: true })
  description: string;

  @Column()
  order: number;

  @Column({ type: 'enum', enum: CardPriorityType, default: CardPriorityType.NONE })
  priority: CardPriorityType;

  @Column({ type: 'timestamp', nullable: true })
  due_date: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamptz', nullable: true })
  deleted_at?: Date | null;

  // Связь с User
  @ManyToOne(() => User, user => user.board_cards, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  // Связь с BoardColumn
  @ManyToOne(() => BoardColumn, boardColumn => boardColumn.board_cards, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'board_column_id' })
  board_column: BoardColumn;

  // Связь с BoardCardMember
  @OneToMany(() => BoardCardMember, boardCardMember => boardCardMember.board_card)
  board_card_members: BoardCardMember[];

  // Связь с BoardCardSubscriber
  @OneToMany(() => BoardCardSubscriber, boardCardSubscriber => boardCardSubscriber.board_card)
  board_card_subscribers: BoardCardSubscriber[];

  // Связь с BoardCardComment
  @OneToMany(() => BoardCardComment, boardCardComment => boardCardComment.board_card)
  board_card_comments: BoardCardComment[];

  // Связь с BoardAction
  @OneToMany(() => BoardAction, boardAction => boardAction.board_card)
  board_actions: BoardAction[];

  // Связь с TimeTracking
  @OneToMany(() => TimeTracking, timeTracking => timeTracking.board_card)
  time_trackings: TimeTracking[];
}
