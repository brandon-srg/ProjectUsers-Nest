import { IsString, IsNotEmpty, MaxLength, IsOptional,IsEmail, IsEnum , ValidateIf, isEmail} from 'class-validator';
import { TypeNotification } from '../../common/enums/typeNotification';
import { Entity as RoleEntity } from 'src/common/enums/entity';


export class CreateRoleDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    name!: string;

    @IsString()
    @MaxLength(100)
    @IsOptional()
    description?: string;

    @IsEnum(TypeNotification)
    @IsNotEmpty()
    typeNotification!: TypeNotification;

    @IsString()
    @IsNotEmpty()
    @IsEmail()
    @ValidateIf((i) => i.typeNotification === TypeNotification.InstitutionalEmail)
    institutional_email! : string;
    
    @IsString()
    @IsNotEmpty()
    @IsEnum(RoleEntity)
    entity!: RoleEntity;

}

