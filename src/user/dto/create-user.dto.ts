import { IsEmail, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsInt()
  @Min(1)
  role_id!: number;

  @IsString()
  @IsNotEmpty()
  names!: string;

  @IsString()
  @IsNotEmpty()
  surnames!: string;

  @IsString()
  @IsNotEmpty()
  document!: string;

  @IsString()
  @IsNotEmpty()
  phone!: string;

  @IsString()
  @IsOptional()
  gender?: string;

  @IsInt()
  @IsOptional()
  document_type_id?: number;
}
