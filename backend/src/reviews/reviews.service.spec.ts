import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { ReviewsService } from './reviews.service';

describe('ReviewsService', () => {
  let service: ReviewsService;
  const review = {
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [ReviewsService, { provide: PrismaService, useValue: { review } }],
    }).compile();

    service = module.get<ReviewsService>(ReviewsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('returns only published reviews to public callers', async () => {
    review.findMany.mockResolvedValue([]);

    await service.findPublished();

    expect(review.findMany).toHaveBeenCalledWith({
      where: { published: true },
      orderBy: { createdAt: 'desc' },
    });
  });

  it('saves new reviews through Prisma', async () => {
    const data = { author: 'Test User', text: 'A review' };
    review.create.mockResolvedValue({ id: 'review-id', ...data });

    await service.create(data);

    expect(review.create).toHaveBeenCalledWith({ data });
  });
});
