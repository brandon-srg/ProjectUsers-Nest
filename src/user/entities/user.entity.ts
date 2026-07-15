import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Status } from '../../common/enums/status';
import { UserInfo } from './user-info.entity';
import { Role } from '../../role/entities/role.entity';
import { Exclude } from 'class-transformer';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id!: number; 

  @Column({ unique: true })
  email!: string;

  @Column()
  @Exclude()
  password!: string;

  @Column({ type: 'enum', enum: Status, default: Status.Active })
  status!: Status;

  @Column({ nullable: true })
  email_verified_at!: Date;

  @Column({ nullable: true })
  last_login!: Date;

  @Column({ nullable: true })
  last_change_password!: Date;

  @Column({ nullable: true })
  logout!: Date;

  @Column({ nullable: true })
  expiry_date!: Date;

  @Column({ type: 'varchar', nullable: true })
  remember_token!: string | null;

  @Column({ nullable: true })
  user_info_id!: number;

  @Column({ nullable: true })
  role_id!: number;

  @Column({ nullable: true, default: 0 })
  failed_login_attempts!: number;

  @OneToOne(() => UserInfo, { eager: true, cascade: true })
  @JoinColumn({ name: 'user_info_id' })
  userInfo!: UserInfo;

  @ManyToOne(() => Role, { eager: true })
  @JoinColumn({ name: 'role_id' })
  role!: Role;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;


}
