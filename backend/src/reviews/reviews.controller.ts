import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto, UpdateReviewDto } from './dto/review.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from '../auth/admin.guard';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, AdminGuard)
  create(@Body() data: CreateReviewDto) {
    return this.reviewsService.create(data);
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard, AdminGuard)
  findAllForAdmin() {
    return this.reviewsService.findAll();
  }

  @Get()
  findAllPublished() {
    return this.reviewsService.findPublished();
  }

  @Get('published')
  findPublished() {
    return this.reviewsService.findPublished();
  }

  @Get('seed')
  @UseGuards(JwtAuthGuard, AdminGuard)
  seed() {
    return this.reviewsService.seed();
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  update(@Param('id') id: string, @Body() data: UpdateReviewDto) {
    return this.reviewsService.update(id, data);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  remove(@Param('id') id: string) {
    return this.reviewsService.remove(id);
  }
}
