import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Like, Repository } from 'typeorm';
import {
  getPagination,
  paginatedResponse,
} from '../../common/utils/pagination';
import {
  CreateFeedbackDto,
  QueryFeedbackDto,
  UpdateFeedbackStatusDto,
} from './dto/feedback.dto';
import { Feedback } from './feedback.entity';

@Injectable()
export class FeedbackService {
  constructor(
    @InjectRepository(Feedback)
    private readonly feedbackRepo: Repository<Feedback>,
  ) {}

  async create(dto: CreateFeedbackDto) {
    const row = this.feedbackRepo.create({
      name: dto.name?.trim() || null,
      phone: dto.phone,
      type: dto.type,
      content: dto.content.trim(),
      status: '待处理',
    });
    const saved = await this.feedbackRepo.save(row);
    return { ok: true, id: String(saved.id) };
  }

  async findAll(query: QueryFeedbackDto) {
    const { page, pageSize, skip, take } = getPagination(query);
    const where: FindOptionsWhere<Feedback> = {};
    if (query.status) where.status = query.status;
    if (query.type) where.type = query.type;
    if (query.phone) where.phone = Like(`%${query.phone}%`);

    const [list, total] = await this.feedbackRepo.findAndCount({
      where,
      order: { id: 'DESC' },
      skip,
      take,
    });
    return paginatedResponse(list, total, page, pageSize);
  }

  async updateStatus(id: number, dto: UpdateFeedbackStatusDto) {
    const row = await this.feedbackRepo.findOne({ where: { id } });
    if (!row) throw new NotFoundException('反馈不存在');
    row.status = dto.status;
    return this.feedbackRepo.save(row);
  }
}
