import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  ManyToOne,
  JoinColumn,
  CreateDateColumn, UpdateDateColumn, DeleteDateColumn
} from 'typeorm';
import { EmailConfirmation } from './email-confirmation';
import { Role } from './role';
import { Device } from './device';
import { Board } from '../../board/domain/board';
import { BoardMember } from '../../board/domain/board-member';
import { BoardCard } from '../../board/domain/board-card';
import { BoardCardMember } from '../../board/domain/board-card-member';
import { BoardCardSubscriber } from '../../board/domain/board-card-subscriber';
import { BoardCardComment } from '../../board/domain/board-card-comment';
import { BoardAction } from '../../board/domain/board-action';
import { TimeTracking } from '../../board/domain/time-tracking';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  first_name: string;

  @Column()
  last_name: string;

  @Column({ unique: true })
  username: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password_hash: string;

  @Column({ type: 'boolean', default: false })
  is_confirmed: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at?: Date | null;

  // Связь с Role
  @ManyToOne(() => Role, { nullable: true })
  @JoinColumn({ name: 'role_id' })
  role: Role;

  // Связь с Device
  @OneToMany(() => Device, device => device.user)
  devices: Device[];

  // Связь с EmailConfirmation
  @OneToMany(() => EmailConfirmation, emailConfirmation => emailConfirmation.user)
  emailConfirmations: EmailConfirmation[];

  // Связь с Board
  @OneToMany(() => Board, board => board.user)
  boards: Board[];

  // Связь с BoardMember
  @OneToMany(() => BoardMember, boardMember => boardMember.user)
  board_members: BoardMember[];

  // Связь с BoardCard
  @OneToMany(() => BoardCard, boardCard => boardCard.user)
  board_cards: BoardCard[];

  // Связь с BoardCardMember
  @OneToMany(() => BoardCardMember, boardCardMember => boardCardMember.user)
  board_card_members: BoardCardMember[];

  // Связь с BoardCardSubscriber
  @OneToMany(() => BoardCardSubscriber, boardCardSubscriber => boardCardSubscriber.user)
  board_card_subscribers: BoardCardSubscriber[];

  // Связь с BoardCardComment
  @OneToMany(() => BoardCardComment, boardCardComment => boardCardComment.user)
  board_card_comments: BoardCardComment[];

  // Связь с BoardAction
  @OneToMany(() => BoardAction, boardAction => boardAction.user)
  board_actions: BoardAction[];

  // Связь с TimeTracking
  @OneToMany(() => TimeTracking, timeTracking => timeTracking.user)
  time_trackings: TimeTracking[];
}
