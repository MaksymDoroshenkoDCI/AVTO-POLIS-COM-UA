import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SiteSettingsDto } from './dto/site-settings.dto';
import { SettingsService } from './settings.service';

@Controller('settings')
@UseGuards(JwtAuthGuard, AdminGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  getSiteSettings() {
    return this.settingsService.findSiteSettings();
  }

  @Patch()
  updateSiteSettings(@Body() settings: SiteSettingsDto) {
    return this.settingsService.updateSiteSettings(settings);
  }
}
