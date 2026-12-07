import { Module } from '@nestjs/common';
import { ConsultationsService } from './consultations.service';
import { ConsultationsController } from './consultations.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AdminGuard } from '../auth/admin.guard';

@Module({
    imports: [PrismaModule],
    controllers: [ConsultationsController],
    providers: [ConsultationsService, AdminGuard],
})
export class ConsultationsModule { }
