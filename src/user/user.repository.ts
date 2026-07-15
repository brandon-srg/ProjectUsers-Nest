import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UserInfo } from './entities/user-info.entity';
import { PasswordHistory } from './entities/password-history.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { FindUsersDto } from './dto/find-users.dto';
import { Status } from '../common/enums/status';

@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>,
    @InjectRepository(PasswordHistory)
    private readonly passwordHistoryRepository: Repository<PasswordHistory>,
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
    if (currentStatus === Status.Blocked) {
      await this.repository.update(id, { status: Status.Active, failed_login_attempts: 0 });
    } else {
      const newStatus = currentStatus === Status.Active ? Status.Inactive : Status.Active;
      await this.repository.update(id, { status: newStatus });
    }
    return this.findById(id);
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.repository.findOne({
      where: { email },
      relations: { userInfo: true, role: true },
    });
  }

  async registerLogin(id: number, Token: string): Promise<void> {
    await this.repository.update(id, {
      last_login: new Date(),
      remember_token: Token,
    });
  }

  async logout(id: number){
    await this.repository.update(id, {
      remember_token: null, 
      logout: new Date() 
    });
  }

  async incrementFailedLoginAttempts(id: number): Promise<void> {
    const user = await this.findById(id);
    if (user) {
      const newFailedAttempts = user.failed_login_attempts + 1;
      await this.repository.update(id, { failed_login_attempts: newFailedAttempts });
      if (newFailedAttempts >= 3) {
        await this.repository.update(id, { status: Status.Blocked});
      }
    }
  }

  async resetFailedLoginAttempts(id: number): Promise<void> {
    await this.repository.update(id, { failed_login_attempts: 0 });
  }

  async getPasswordHistory(userId: number): Promise<PasswordHistory[]> {
    return this.passwordHistoryRepository.find({
      where: { user_id: userId },
      order: { createdAt: 'DESC' },
      take: 5,
    });
  }

  async savePasswordHistory(userId: number, hashedPassword: string): Promise<void> {
    const count = await this.passwordHistoryRepository.count({ where: { user_id: userId } });
    if (count >= 5) {
      const oldest = await this.passwordHistoryRepository.find({
        where: { user_id: userId },
        order: { createdAt: 'ASC' },
        take: 1,
      });
      await this.passwordHistoryRepository.delete(oldest[0].id);
    }
    const record = this.passwordHistoryRepository.create({ user_id: userId, password: hashedPassword });
    await this.passwordHistoryRepository.save(record);
  }

  async updatePassword(userId: number, hashedPassword: string): Promise<void> {
    await this.repository.update(userId, {
      password: hashedPassword,
      last_change_password: new Date(),
    });
  }

}
