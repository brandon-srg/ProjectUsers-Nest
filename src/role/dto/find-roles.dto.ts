import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { Status } from '../../common/enums/status';
import { Entity as RoleEntity } from '../../common/enums/entity';
import { TypeNotification } from '../../common/enums/typeNotification';

export class FindRolesDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(Status)
  status?: Status;

  @IsOptional()
  @IsEnum(RoleEntity)
  entity?: RoleEntity;

  @IsOptional()
  @IsEnum(TypeNotification)
  typeNotification?: TypeNotification;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;
}
