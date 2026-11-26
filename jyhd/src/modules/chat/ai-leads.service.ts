import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, FindOptionsWhere, Like, Repository } from 'typeorm';
import {
  getPagination,
  paginatedResponse,
} from '../../common/utils/pagination';
import { QueryAiLeadDto, UpdateAiLeadStatusDto } from './dto/ai-lead.dto';
import { YjhkLead } from './yjhk-lead.entity';

@Injectable()
export class AiLeadsService {
  constructor(
    @InjectRepository(YjhkLead)
    private readonly leadRepo: Repository<YjhkLead>,
  ) {}

  async findAll(query: QueryAiLeadDto) {
    const { page, pageSize, skip, take } = getPagination(query);
    const where: FindOptionsWhere<YjhkLead> = {};

    if (query.status) where.status = query.status;
    if (query.phone) where.phone = Like(`%${query.phone.trim()}%`);
    if (query.name) where.name = Like(`%${query.name.trim()}%`);

    if (query.startDate || query.endDate) {
      const start = query.startDate
        ? new Date(`${query.startDate} 00:00:00`)
        : new Date('1970-01-01 00:00:00');
      const end = query.endDate
        ? new Date(`${query.endDate} 23:59:59`)
        : new Date();
      where.createTime = Between(start, end);
    }

    const [list, total] = await this.leadRepo.findAndCount({
      where,
      order: { createTime: 'DESC', id: 'DESC' },
      skip,
      take,
    });

    return paginatedResponse(
      list.map((row) => this.toListItem(row)),
      total,
      page,
      pageSize,
    );
  }

  async findOne(id: number) {
    const row = await this.leadRepo.findOne({ where: { id } });
    if (!row) return null;
    return this.toDetail(row);
  }

  async updateStatus(id: number, dto: UpdateAiLeadStatusDto) {
    const row = await this.leadRepo.findOne({ where: { id } });
    if (!row) return null;
    row.status = dto.status;
    const saved = await this.leadRepo.save(row);
    return this.toListItem(saved);
  }

  async findAllForExport(query: QueryAiLeadDto) {
    const where: FindOptionsWhere<YjhkLead> = {};
    if (query.status) where.status = query.status;
    if (query.phone) where.phone = Like(`%${query.phone.trim()}%`);
    if (query.name) where.name = Like(`%${query.name.trim()}%`);
    if (query.startDate || query.endDate) {
      const start = query.startDate
        ? new Date(`${query.startDate} 00:00:00`)
        : new Date('1970-01-01 00:00:00');
      const end = query.endDate
        ? new Date(`${query.endDate} 23:59:59`)
        : new Date();
      where.createTime = Between(start, end);
    }

    const list = await this.leadRepo.find({
      where,
      order: { createTime: 'DESC', id: 'DESC' },
      take: 2000,
    });
    return list.map((row) => this.toListItem(row));
  }

  private toListItem(row: YjhkLead) {
    return {
      id: row.id,
      name: row.name,
      phone: row.phone,
      wechat: row.wechat,
      area: row.area,
      remark: row.remark,
      channel: row.channel,
      sessionId: row.sessionId,
      status: row.status,
      archiveReason: row.archiveReason,
      createTime: row.createTime,
      updatedAt: row.updatedAt,
    };
  }

  private toDetail(row: YjhkLead) {
    let chatHistory: Array<{ role: string; content: string }> = [];
    if (row.chatHistory) {
      try {
        const parsed = JSON.parse(row.chatHistory) as unknown;
        if (Array.isArray(parsed)) {
          chatHistory = parsed as Array<{ role: string; content: string }>;
        }
      } catch {
        chatHistory = [];
      }
    }
    return {
      ...this.toListItem(row),
      chatHistory,
    };
  }
}
