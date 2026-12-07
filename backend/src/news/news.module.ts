import { Module } from '@nestjs/common';
import { NewsService } from './news.service';
import { NewsController } from './news.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AdminGuard } from '../auth/admin.guard';

@Module({
    imports: [PrismaModule],
    controllers: [NewsController],
    providers: [NewsService, AdminGuard],
})
export class NewsModule { }
