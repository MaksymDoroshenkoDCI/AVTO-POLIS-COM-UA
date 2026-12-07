import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { ProductsService } from './products.service';

describe('ProductsService', () => {
  let service: ProductsService;
  const product = {
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProductsService, { provide: PrismaService, useValue: { product } }],
    }).compile();
    service = module.get<ProductsService>(ProductsService);
  });

  it('saves new products through Prisma', async () => {
    const data = { title: 'Test product', basePrice: 1 };
    product.create.mockResolvedValue({ id: 'product-id', ...data });

    await service.create(data);

    expect(product.create).toHaveBeenCalledWith({ data });
  });

  it('updates persisted products by id', async () => {
    const data = { basePrice: 2 };
    product.update.mockResolvedValue({ id: 'product-id', ...data });

    await service.update('product-id', data);

    expect(product.update).toHaveBeenCalledWith({ where: { id: 'product-id' }, data });
  });
});
