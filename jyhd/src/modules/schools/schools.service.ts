import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { likeContains, resolveKeyword } from '../../common/utils/like';
import {
  getPagination,
  paginatedResponse,
} from '../../common/utils/pagination';
import {
  CreateSchoolDto,
  QuerySchoolDto,
  UpdateSchoolDto,
} from './dto/school.dto';
import { School } from './school.entity';

@Injectable()
export class SchoolsService {
  constructor(
    @InjectRepository(School)
    private readonly schoolRepo: Repository<School>,
  ) {}

  async findAll(query: QuerySchoolDto) {
    const { page, pageSize, skip, take } = getPagination(query);
    const keyword = resolveKeyword(query);
    const qb = this.schoolRepo.createQueryBuilder('school');

    if (query.category) {
      qb.andWhere('school.category = :category', { category: query.category });
    }
    if (query.verified !== undefined) {
      qb.andWhere('school.verified = :verified', {
        verified: query.verified,
      });
    }
    if (keyword) {
      qb.andWhere(
        `(
          school.name LIKE :kw
          OR school.mainTags LIKE :kw
          OR school.category LIKE :kw
          OR school.description LIKE :kw
        )`,
        { kw: likeContains(keyword) },
      );
    }

    qb.orderBy('school.id', 'DESC').skip(skip).take(take);

    const [list, total] = await qb.getManyAndCount();
    return paginatedResponse(list, total, page, pageSize);
  }

  async findOne(id: number) {
    const school = await this.schoolRepo.findOne({ where: { id } });
    if (!school) {
      throw new NotFoundException('机构不存在');
    }
    return school;
  }

  async create(dto: CreateSchoolDto) {
    const school = this.schoolRepo.create(dto);
    return this.schoolRepo.save(school);
  }

  async update(id: number, dto: UpdateSchoolDto) {
    const school = await this.findOne(id);
    Object.assign(school, dto);
    return this.schoolRepo.save(school);
  }

  async remove(id: number) {
    const school = await this.findOne(id);
    await this.schoolRepo.softRemove(school);
    return { id };
  }
}
