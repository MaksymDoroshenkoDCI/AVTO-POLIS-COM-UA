import { IsEmail, IsNotEmpty, IsString, IsUrl } from 'class-validator';

export class SiteSettingsDto {
  @IsNotEmpty()
  @IsString()
  phone: string;

  @IsEmail()
  email: string;

  @IsUrl({ require_protocol: true })
  telegramUrl: string;

  @IsUrl({ require_protocol: true })
  instagramUrl: string;
}
