import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, FindOptionsWhere, Like, Repository } from 'typeorm';
import {
  getPagination,
  paginatedResponse,
} from '../../common/utils/pagination';
import { NotifyService } from '../notify/notify.service';
import {
  CreateLeadDto,
  QueryLeadDto,
  UpdateLeadStatusDto,
} from './dto/lead.dto';
import { Lead } from './lead.entity';

@Injectable()
export class LeadsService {
  constructor(
    @InjectRepository(Lead)
    private readonly leadRepo: Repository<Lead>,
    private readonly notifyService: NotifyService,
  ) {}

  async create(dto: CreateLeadDto) {
    const submittedAt = new Date();
    const lead = this.leadRepo.create({
      phone: dto.phone,
      course: dto.course,
      sourcePage: dto.source_page,
      sourceTitle: dto.source_title ?? null,
      sourceType: dto.source_type ?? null,
      searchKeyword: dto.search_keyword ?? null,
      referrer: dto.referrer ?? null,
      submittedAt,
      status: '待跟进',
    });
    const saved = await this.leadRepo.save(lead);

    await this.notifyService.sendLeadNotify({
      phone: saved.phone,
      course: saved.course,
      sourceTitle: saved.sourceTitle,
      sourceType: saved.sourceType,
      searchKeyword: saved.searchKeyword,
      submittedAt: saved.submittedAt,
    });

    return { ok: true, id: String(saved.id) };
  }

  async findAll(query: QueryLeadDto) {
    const { page, pageSize, skip, take } = getPagination(query);
    const where: FindOptionsWhere<Lead> = {};

    if (query.status) where.status = query.status;
    if (query.phone) where.phone = Like(`%${query.phone}%`);
    if (query.source_type) where.sourceType = query.source_type;

    if (query.startDate || query.endDate) {
      const start = query.startDate
        ? new Date(`${query.startDate} 00:00:00`)
        : new Date('1970-01-01 00:00:00');
      const end = query.endDate
        ? new Date(`${query.endDate} 23:59:59`)
        : new Date();
      where.submittedAt = Between(start, end);
    }

    const [list, total] = await this.leadRepo.findAndCount({
      where,
      order: { submittedAt: 'DESC', id: 'DESC' },
      skip,
      take,
    });

    return paginatedResponse(list, total, page, pageSize);
  }

  async updateStatus(id: number, dto: UpdateLeadStatusDto) {
    const lead = await this.leadRepo.findOne({ where: { id } });
    if (!lead) {
      return null;
    }
    lead.status = dto.status;
    return this.leadRepo.save(lead);
  }
}
