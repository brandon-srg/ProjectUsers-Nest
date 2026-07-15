import { User } from '../../user/entities/user.entity';

export class LoginEvent {
  constructor(
    public readonly user: User | null,
    public readonly email: string,
    public readonly successful: boolean,
    public readonly failureReason: string | null,
    public readonly ipAddress: string,
    public readonly userAgent: string,
  ) {}
}
