import { IsNotEmpty, IsOptional, IsEmail, IsIn, IsString } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateConsultationDto {
    @IsNotEmpty()
    @IsString()
    name: string;

    @IsOptional()
    @Transform(({ value }) => (typeof value === 'string' && value.trim() === '' ? undefined : value))
    @IsEmail()
    email?: string;

    @IsNotEmpty()
    @IsString()
    phone: string;

    @IsOptional()
    @IsString()
    service?: string;

    @IsOptional()
    @IsString()
    message?: string;
}

export class UpdateConsultationStatusDto {
    @IsNotEmpty()
    @IsIn(['PENDING', 'CONTACTED', 'COMPLETED', 'CANCELLED'])
    status: 'PENDING' | 'CONTACTED' | 'COMPLETED' | 'CANCELLED';
}
