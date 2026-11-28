import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from 'typeorm';
import { User } from './user';

export enum CodeType {
  CONFIRMATION = 'confirmation',
  RECOVERY = 'recovery'
}

@Entity()
export class EmailConfirmation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: CodeType, default: CodeType.CONFIRMATION })
  code_type: CodeType;

  @Column({ nullable: true })
  confirmation_code: string | null;

  @Column({ nullable: true })
  recovery_code: string | null;

  @Column({ type: 'timestamp', nullable: true })
  expiration_date: Date | null;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @ManyToOne(() => User, user => user.emailConfirmations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
