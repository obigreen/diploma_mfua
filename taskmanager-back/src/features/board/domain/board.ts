import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from 'typeorm';
import { User } from '../../user-account/domain/user';
import { BoardMember } from './board-member';
import { BoardColumn } from './board-column';
import { InviteLink } from './invite-link';
import { BoardAction } from './board-action';
import { TimeTracking } from './time-tracking';

@Entity()
export class Board {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ nullable: true })
  description: string;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at?: Date | null;

  // Связь с User
  @ManyToOne(() => User, user => user.boards, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  // Связь с BoardMember
  @OneToMany(() => BoardMember, boardMember => boardMember.board)
  board_members: BoardMember[];

  // Связь с BoardColumn
  @OneToMany(() => BoardColumn, boardColumn => boardColumn.board)
  board_columns: BoardColumn[];

  // Связь с InviteLink
  @OneToOne(() => InviteLink, inviteLink => inviteLink.board)
  inviteLink: InviteLink;

  // Связь с BoardAction
  @OneToMany(() => BoardAction, boardAction => boardAction.board)
  board_actions: BoardAction[];

  // Связь с TimeTracking
  @OneToMany(() => TimeTracking, timeTracking => timeTracking.board)
  time_trackings: TimeTracking[];
}
