import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { UserRepository } from './user.repository';
import { User } from './entities/user.entity';
import { UserInfo } from './entities/user-info.entity';
import { PasswordHistory } from './entities/password-history.entity';
import { LoginHistory } from './entities/login-history.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserInfo, PasswordHistory, LoginHistory])],
  controllers: [UserController],
  providers: [UserService, UserRepository],
  exports: [UserRepository],
})
export class UserModule {}
