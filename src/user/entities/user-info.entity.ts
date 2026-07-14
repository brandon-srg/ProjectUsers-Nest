import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('user_info')
export class UserInfo {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  names!: string;

  @Column()
  surnames!: string;

  @Column({ unique: true })
  document!: string;

  @Column()
  phone!: string;

  @Column({ nullable: true })
  gender!: string;

  @Column({ nullable: true })
  document_type_id!: number;

  @Column({ nullable: true })
  signature!: string;

  @Column({ nullable: true })
  photo!: string;

  @Column({ nullable: true })
  professional_reg!: string;

  @Column({ nullable: true })
  professional_type!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
