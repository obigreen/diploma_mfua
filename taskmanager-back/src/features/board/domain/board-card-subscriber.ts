import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from '../../user-account/domain/user';
import { BoardCard } from './board-card';

@Entity()
export class BoardCardSubscriber {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  subscribe_at: Date;

  @DeleteDateColumn({ nullable: true })
  deleted_at?: Date = null;

  // Связь с BoardCard
  @ManyToOne(() => BoardCard, boardCard => boardCard.board_card_subscribers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'board_card_id' })
  board_card: BoardCard;

  // Связь с User
  @ManyToOne(() => User, user => user.board_card_subscribers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
