import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  let service: SettingsService;
  const pageContent = {
    findUnique: jest.fn(),
    upsert: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [SettingsService, { provide: PrismaService, useValue: { pageContent } }],
    }).compile();
    service = module.get<SettingsService>(SettingsService);
  });

  it('upserts site settings under a stable key', async () => {
    const settings = {
      phone: '+380000000000',
      email: 'test@example.com',
      telegramUrl: 'https://t.me/example',
      instagramUrl: 'https://instagram.com/example',
    };
    pageContent.upsert.mockResolvedValue({ pageKey: 'site-settings', content: settings });

    await service.updateSiteSettings(settings);

    expect(pageContent.upsert).toHaveBeenCalledWith({
      where: { pageKey: 'site-settings' },
      update: { content: settings },
      create: { pageKey: 'site-settings', content: settings },
    });
  });
});
