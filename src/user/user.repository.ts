import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UserInfo } from './entities/user-info.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { FindUsersDto } from './dto/find-users.dto';
import { Status } from '../common/enums/status';

@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>,
    private readonly dataSource: DataSource,
  ) {}

  async createUser(data: CreateUserDto, hashedPassword: string): Promise<User | null> {
    const user = await this.dataSource.transaction(async (manager) =>
      {
        const userInfo = manager.create(UserInfo, {
          names: data.names,
          surnames: data.surnames,
          document: data.document,
          phone: data.phone,
          gender: data.gender,
          document_type_id: data.document_type_id,
        });
        const savedUserInfo = await manager.save(userInfo);

        const user = manager.create(User, {
          email: data.email,
          password: hashedPassword,
          role_id: data.role_id,
          user_info_id: savedUserInfo.id,
          status: Status.Active,
        });

        return await manager.save(user);
      });

      return await this.findById(user.id);
  }

  async findAll(filters: FindUsersDto): Promise<{ data: User[]; total: number; page: number; limit: number }> {
    const { search, status, role_id, document, page = 1, limit = 10 } = filters;

    const query = this.repository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.userInfo', 'userInfo')
      .leftJoinAndSelect('user.role', 'role');

    if (status) {
      query.andWhere('user.status = :status', { status });
    }

    if (role_id) {
      query.andWhere('user.role_id = :role_id', { role_id });
    }

    if (document) {
      query.andWhere('userInfo.document = :document', { document });
    }

    if (search) {
      query.andWhere(
        "(user.email ILIKE :search OR userInfo.phone ILIKE :search OR CONCAT(userInfo.names, ' ', userInfo.surnames) ILIKE :search)",
        { search: `%${search}%` },
      );
    }

    query.orderBy('userInfo.names', 'ASC');

    const [data, total] = await query
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit };
  }

  async findById(id: number): Promise<User | null> {
    return await this.repository.findOne({
        where:{ id },
      relations: { userInfo: true, role: true },
    });
  }

  async updateUser(id: number, data: UpdateUserDto): Promise<User | null> {
    const user = await this.findById(id);
    if (!user) return null;

    await this.dataSource.transaction(async (manager) => {
      await manager.update(UserInfo, user.user_info_id,{
        
        names: data.names,
        surnames: data.surnames,
        document: data.document,
        phone: data.phone,
        gender: data.gender,
        document_type_id: data.document_type_id,
      });

      await manager.update(User, id, {
        ...(data.email && { email: data.email }),
        ...(data.role_id && { role_id: data.role_id }),
      });
    });

    return this.findById(id);
  }

  async toggleStatus(id: number, currentStatus: Status): Promise<User | null> {
    const newStatus = currentStatus === Status.Active ? Status.Inactive : Status.Active;
    await this.repository.update(id, { status: newStatus });
    return this.findById(id);
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.repository.findOne({
      where: { email },
      relations: { userInfo: true, role: true },
    });
  }
}
