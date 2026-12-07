import { Controller, Get, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';

@Controller('admin/dashboard')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminDashboardController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async getStats() {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const [requestsToday, clients, publishedNews, activePolicies, recentRequests] = await Promise.all([
      this.prisma.consultationRequest.count({
        where: { createdAt: { gte: startOfDay } },
      }),
      this.prisma.user.count({ where: { role: 'CLIENT' } }),
      this.prisma.news.count({ where: { published: true } }),
      this.prisma.policy.count({ where: { status: 'ACTIVE' } }),
      this.prisma.consultationRequest.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ]);

    return { requestsToday, clients, publishedNews, activePolicies, recentRequests };
  }
}
