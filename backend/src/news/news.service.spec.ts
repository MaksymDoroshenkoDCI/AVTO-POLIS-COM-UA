import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { NewsService } from './news.service';

describe('NewsService', () => {
    let service: NewsService;
    const newsRepository = {
        findMany: jest.fn(),
        findFirst: jest.fn(),
    };

    beforeEach(async () => {
        jest.clearAllMocks();
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                NewsService,
                { provide: PrismaService, useValue: { news: newsRepository } },
            ],
        }).compile();

        service = module.get<NewsService>(NewsService);
    });

    it('returns only published articles to public callers', async () => {
        newsRepository.findMany.mockResolvedValue([]);

        await service.findAll();

        expect(newsRepository.findMany).toHaveBeenCalledWith({
            where: { published: true },
            orderBy: { createdAt: 'desc' },
        });
    });

    it('returns drafts to the admin listing', async () => {
        newsRepository.findMany.mockResolvedValue([]);

        await service.findAllForAdmin();

        expect(newsRepository.findMany).toHaveBeenCalledWith({
            orderBy: { updatedAt: 'desc' },
        });
    });

    it('does not expose draft articles by slug', async () => {
        newsRepository.findFirst.mockResolvedValue(null);

        await expect(service.findBySlug('draft-article')).rejects.toThrow(NotFoundException);
        expect(newsRepository.findFirst).toHaveBeenCalledWith({
            where: { slug: 'draft-article', published: true },
        });
    });
});
