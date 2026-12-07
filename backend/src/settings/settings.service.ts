import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SiteSettingsDto } from './dto/site-settings.dto';

export interface SiteSettings {
  phone: string;
  email: string;
  telegramUrl: string;
  instagramUrl: string;
}

const DEFAULT_SETTINGS: SiteSettings = {
  phone: '+38 (097) 717-21-21',
  email: 'info@avto-polis.com.ua',
  telegramUrl: 'https://t.me/avtopoliscomua',
  instagramUrl: 'https://instagram.com/avtopolis',
};

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async findSiteSettings(): Promise<SiteSettings> {
    const record = await this.prisma.pageContent.findUnique({
      where: { pageKey: 'site-settings' },
    });

    if (!record || typeof record.content !== 'object' || record.content === null || Array.isArray(record.content)) {
      return DEFAULT_SETTINGS;
    }

    const content = record.content as Prisma.JsonObject;
    return {
      phone: this.getString(content.phone, DEFAULT_SETTINGS.phone),
      email: this.getString(content.email, DEFAULT_SETTINGS.email),
      telegramUrl: this.getString(content.telegramUrl, DEFAULT_SETTINGS.telegramUrl),
      instagramUrl: this.getString(content.instagramUrl, DEFAULT_SETTINGS.instagramUrl),
    };
  }

  async updateSiteSettings(settings: SiteSettingsDto): Promise<SiteSettings> {
    const content: Prisma.InputJsonObject = {
      phone: settings.phone,
      email: settings.email,
      telegramUrl: settings.telegramUrl,
      instagramUrl: settings.instagramUrl,
    };

    await this.prisma.pageContent.upsert({
      where: { pageKey: 'site-settings' },
      update: { content },
      create: { pageKey: 'site-settings', content },
    });

    return settings;
  }

  private getString(value: Prisma.JsonValue | undefined, fallback: string): string {
    return typeof value === 'string' ? value : fallback;
  }
}
