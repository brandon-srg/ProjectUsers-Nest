import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { UserRepository } from '../user/user.repository';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { LoginEvent } from './events/login.event';
import { Status } from '../common/enums/status';

@Injectable()
export class AuthService {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly jwtService: JwtService,
        private readonly eventEmitter: EventEmitter2,
    ) {}

    async login(authDto: LoginDto, ipAddress: string, userAgent: string) {
        const user = await this.userRepository.findByEmail(authDto.email);

        if (!user) {
            this.eventEmitter.emit('login.attempt', new LoginEvent(null, authDto.email, false, 'user_not_found', ipAddress, userAgent));
            throw new UnauthorizedException('Usuario no encontrado');
        }

        if (user.status === Status.Blocked) {
            this.eventEmitter.emit('login.attempt', new LoginEvent(user, authDto.email, false, 'user_blocked', ipAddress, userAgent));
            throw new UnauthorizedException('Usuario bloqueado');
        }

        if (user.status === Status.Inactive) {
            this.eventEmitter.emit('login.attempt', new LoginEvent(user, authDto.email, false, 'user_inactive', ipAddress, userAgent));
            throw new UnauthorizedException('Usuario inactivo');
        }

        const isMatch = await bcrypt.compare(authDto.password, user.password);
        if (!isMatch) {
            await this.userRepository.incrementFailedLoginAttempts(user.id);
            this.eventEmitter.emit('login.attempt', new LoginEvent(user, authDto.email, false, 'wrong_password', ipAddress, userAgent));
            throw new UnauthorizedException('Contraseña incorrecta');
        }

        await this.userRepository.resetFailedLoginAttempts(user.id);

        const payload = { sub: user.id, email: user.email, role: user.role.name };
        const token = await this.jwtService.signAsync(payload);
        await this.userRepository.registerLogin(user.id, token);

        this.eventEmitter.emit('login.attempt', new LoginEvent(user, authDto.email, true, null, ipAddress, userAgent));
        return { access_token: token };
    }

    async logoutUser(userId: number) {
        return await this.userRepository.logout(userId);
    }

    async changePassword(userId: number, dto: ChangePasswordDto): Promise<void> {
        const history = await this.userRepository.getPasswordHistory(userId);
        for (const record of history) {
            const isReused = await bcrypt.compare(dto.password, record.password);
            if (isReused) throw new BadRequestException('Ya usaste esa contraseña anteriormente');
        }
        const hashedPassword = await bcrypt.hash(dto.password, 10);
        await this.userRepository.updatePassword(userId, hashedPassword);
        await this.userRepository.savePasswordHistory(userId, hashedPassword);
    }
}
