import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserRepository } from '../user/user.repository';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import { Status} from '../common/enums/status';

@Injectable()
export class AuthService {
    constructor(private readonly userRepository: UserRepository, private readonly jwtService: JwtService) {}

    async validateUser(authDto: LoginDto) {
        const user = await this.userRepository.findByEmail(authDto.email);
        if (!user) {
            throw new UnauthorizedException('Usuario no encontrado');
        }else if (user.status === Status.Inactive) {
            throw new UnauthorizedException('Usuario inactivo');
        }

        const isMatch = await bcrypt.compare(authDto.password, user.password);
        if (!isMatch) {
            throw new UnauthorizedException('Contraseña incorrecta');
        }
        
        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role.name,
        };
        const token = await this.jwtService.signAsync(payload);
        return { access_token: token };
    }
}
