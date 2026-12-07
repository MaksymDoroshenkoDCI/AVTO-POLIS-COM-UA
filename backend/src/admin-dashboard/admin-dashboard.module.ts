import { Module } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard';
import { PrismaModule } from '../prisma/prisma.module';
import { AdminDashboardController } from './admin-dashboard.controller';

@Module({
  imports: [PrismaModule],
  controllers: [AdminDashboardController],
  providers: [AdminGuard],
})
export class AdminDashboardModule {}
