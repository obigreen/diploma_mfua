import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user';

export enum RoleType {
  USER = 'user',
  ADMIN = 'admin',
  SUPER_ADMIN = 'super-admin',
  MODERATOR = 'moderator'
}

@Entity()
export class Role {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: RoleType, default: RoleType.USER })
  name: string;

  @Column({ length: 255 })
  description: string;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  // Связь с User
  @OneToMany(() => User, user => user.role)
  users: User[];
}
