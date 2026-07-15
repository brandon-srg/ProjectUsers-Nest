import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LoginEvent } from '../events/login.event';
import { LoginHistory } from '../../user/entities/login-history.entity';

@Injectable()
export class StoreLoginListener {
  constructor(
    @InjectRepository(LoginHistory)
    private readonly loginHistoryRepository: Repository<LoginHistory>,
  ) {}

  @OnEvent('login.attempt')
  async handle(event: LoginEvent) {
    const record = this.loginHistoryRepository.create({
      user_id: event.user?.id ?? null,
      email: event.email,
      ip_address: event.ipAddress,
      user_agent: event.userAgent,
      successful: event.successful,
      failure_reason: event.failureReason,
    });
    await this.loginHistoryRepository.save(record);
  }
}
