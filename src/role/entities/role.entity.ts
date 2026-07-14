import {PrimaryGeneratedColumn, Column, Entity } from 'typeorm'
import { Entity as RoleEntity } from '../../common/enums/entity';
import { TypeNotification } from '../../common/enums/typeNotification';
import { Status } from '../../common/enums/status';

@Entity('roles')
export class Role  {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'varchar', unique: true, length: 50, nullable: false })
    name!: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    description?: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    institutional_email?: string;

    @Column({ type: 'enum', enum: RoleEntity })
    entity!: RoleEntity;

    @Column({ type: 'enum', enum: TypeNotification})
    typeNotification!: TypeNotification;

    @Column({ type: 'enum', enum: Status, default: Status.Active })
    status!: Status;

    @Column({ type: 'boolean', default: false })
    hidden!: boolean;
    
    @Column({ type: 'boolean', default: false })
    isSuperAdmin!: boolean;

    @Column({ type: 'varchar', length: 100, nullable: true })
    slug?: string;

}
