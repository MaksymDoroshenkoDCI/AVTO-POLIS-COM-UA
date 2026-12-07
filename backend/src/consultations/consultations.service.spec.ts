import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { ConsultationsService } from './consultations.service';

describe('ConsultationsService', () => {
  let service: ConsultationsService;
  const consultationRequest = {
    create: jest.fn(),
    findMany: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConsultationsService,
        { provide: PrismaService, useValue: { consultationRequest } },
      ],
    }).compile();
    service = module.get<ConsultationsService>(ConsultationsService);
  });

  it('creates consultation requests in Prisma', async () => {
    const data = { name: 'Test User', phone: '+380000000000' };
    consultationRequest.create.mockResolvedValue({ id: 'request-id', ...data });

    await service.create(data);

    expect(consultationRequest.create).toHaveBeenCalledWith({ data });
  });

  it('persists status changes by request id', async () => {
    const data = { status: 'COMPLETED' as const };
    consultationRequest.update.mockResolvedValue({ id: 'request-id', ...data });

    await service.updateStatus('request-id', data);

    expect(consultationRequest.update).toHaveBeenCalledWith({
      where: { id: 'request-id' },
      data,
    });
  });
});
