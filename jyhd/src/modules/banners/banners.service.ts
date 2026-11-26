import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Banner } from './banner.entity';
import { CreateBannerDto, UpdateBannerDto } from './dto/banner.dto';

@Injectable()
export class BannersService {
  constructor(
    @InjectRepository(Banner)
    private readonly bannerRepo: Repository<Banner>,
  ) {}

  async findEnabled() {
    return this.bannerRepo.find({
      where: { enabled: 1 },
      order: { sort: 'ASC', id: 'DESC' },
    });
  }

  async findAllAdmin() {
    return this.bannerRepo.find({
      order: { sort: 'ASC', id: 'DESC' },
    });
  }

  async create(dto: CreateBannerDto) {
    const banner = this.bannerRepo.create(dto);
    return this.bannerRepo.save(banner);
  }

  async update(id: number, dto: UpdateBannerDto) {
    const banner = await this.bannerRepo.findOne({ where: { id } });
    if (!banner) {
      throw new NotFoundException('轮播图不存在');
    }
    Object.assign(banner, dto);
    return this.bannerRepo.save(banner);
  }

  async remove(id: number) {
    const banner = await this.bannerRepo.findOne({ where: { id } });
    if (!banner) {
      throw new NotFoundException('轮播图不存在');
    }
    await this.bannerRepo.remove(banner);
    return { id };
  }
}
