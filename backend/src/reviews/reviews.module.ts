import { Module } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { ReviewsController } from './reviews.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AdminGuard } from '../auth/admin.guard';

@Module({
  imports: [PrismaModule],
  providers: [ReviewsService, AdminGuard],
  controllers: [ReviewsController],
})
export class ReviewsModule {}
