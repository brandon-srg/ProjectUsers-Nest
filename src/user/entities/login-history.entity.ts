import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('login_histories')
export class LoginHistory {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ nullable: true })
  user_id!: number | null;

  @Column({ type: 'varchar', nullable: true })
  email!: string;

  @Column({ type: 'varchar' })
  ip_address!: string;

  @Column({ type: 'varchar' })
  user_agent!: string;

  @Column({ type: 'boolean' })
  successful!: boolean;

  @Column({ type: 'varchar', nullable: true })
  failure_reason!: string | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @CreateDateColumn()
  createdAt!: Date;
}
