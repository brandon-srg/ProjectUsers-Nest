import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserModule } from '../user/user.module';
import { JwtModule} from '@nestjs/jwt';
import { JwtStrategy } from './strategies/jwt.strategy';
import { StoreLoginListener } from './listeners/store-login.listener';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoginHistory } from '../user/entities/login-history.entity';

@Module({
  imports: [
    UserModule,
    TypeOrmModule.forFeature([LoginHistory]),
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: process.env.JWT_SECRET,
        signOptions: { expiresIn: '1h' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, StoreLoginListener]
})
export class AuthModule {}
