import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Role } from "./entities/role.entity";
import { CreateRoleDto } from "./dto/create-role.dto";
import { UpdateRoleDto } from "./dto/update-role.dto";
import { FindRolesDto } from "./dto/find-roles.dto";
import { Status } from "../common/enums/status";

@Injectable()
export class RoleRepository {

    constructor(
        @InjectRepository(Role)
        private readonly repository: Repository<Role>,
    ) {}

    async createRole(data: CreateRoleDto): Promise<Role> {
        const role = this.repository.create(data);
        return this.repository.save(role);
    }

    async findAll(filters: FindRolesDto): Promise<{ data: Role[]; total: number; page: number; limit: number }> {
        const { search, status, entity, typeNotification, page = 1, limit = 10 } = filters;

        const query = this.repository.createQueryBuilder('role');

        if (search) {
            query.andWhere('(role.name ILIKE :search OR role.description ILIKE :search)', {
                search: `%${search}%`,
            });
        }

        if (status) {
            query.andWhere('role.status = :status', { status });
        }

        if (entity) {
            query.andWhere('role.entity = :entity', { entity });
        }

        if (typeNotification) {
            query.andWhere('role.typeNotification = :typeNotification', { typeNotification });
        }

        query.orderBy('role.name', 'ASC');

        const [data, total] = await query
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();

        return { data, total, page, limit };
    }

    async findById(id: number): Promise<Role | null> {
        return this.repository.findOne({ where: { id } });
    }

    async updateRole(id: number, data: UpdateRoleDto): Promise<Role | null> {
        await this.repository.update(id, data);
        return this.findById(id);
    }

    async toggleStatus(id: number, currentStatus: Status): Promise<Role | null> {
        const newStatus = currentStatus === Status.Active ? Status.Inactive : Status.Active;
        await this.repository.update(id, { status: newStatus });
        return this.findById(id);
    }
}
