import { Injectable, UnauthorizedException} from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import {UserRepository} from '../../user/user.repository';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly userRepository: UserRepository) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET!,
      passReqToCallback: true,
    });

  }

  async validate(req: Request, payload: any) {
  const token = ExtractJwt.fromAuthHeaderAsBearerToken()(req as any);
  const user = await this.userRepository.findById(payload.sub);
  
  if (!user || user.remember_token !== token) {
    throw new UnauthorizedException('Sesión inválida');
    }
    return { id: user.id, email: user.email, role: user.role.name };
  }

}