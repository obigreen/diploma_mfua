import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from '../../user-account/domain/user';
import { BoardCard } from './board-card';

@Entity()
export class BoardCardMember {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  joined_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at?: Date | null;

  // Связь с BoardCard
  @ManyToOne(() => BoardCard, boardCard => boardCard.board_card_members, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'board_card_id' })
  board_card: BoardCard;

  // Связь с User
  @ManyToOne(() => User, user => user.board_card_members, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
