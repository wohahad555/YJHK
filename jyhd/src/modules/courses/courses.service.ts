import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { likeContains, resolveKeyword } from '../../common/utils/like';
import {
  getPagination,
  paginatedResponse,
} from '../../common/utils/pagination';
import { School } from '../schools/school.entity';
import {
  CreateCourseDto,
  QueryCourseDto,
  UpdateCourseDto,
} from './dto/course.dto';
import { Course } from './course.entity';
import { SiteSetting } from './site-setting.entity';

@Injectable()
export class CoursesService {
  constructor(
    @InjectRepository(Course)
    private readonly courseRepo: Repository<Course>,
    @InjectRepository(School)
    private readonly schoolRepo: Repository<School>,
    @InjectRepository(SiteSetting)
    private readonly settingRepo: Repository<SiteSetting>,
  ) {}

  async getSiteSettings() {
    const row = await this.ensureSiteSettings();
    return { requireSchool: Number(row.requireSchool) === 1 };
  }

  async updateSiteSettings(requireSchool: boolean) {
    const row = await this.ensureSiteSettings();
    row.requireSchool = requireSchool ? 1 : 0;
    await this.settingRepo.save(row);
    return { requireSchool };
  }

  private async ensureSiteSettings() {
    let row = await this.settingRepo.findOne({ where: { id: 1 } });
    if (!row) {
      row = this.settingRepo.create({ id: 1, requireSchool: 0 });
      row = await this.settingRepo.save(row);
    }
    return row;
  }

  async findAll(query: QueryCourseDto, publicOnly = false) {
    const { page, pageSize, skip, take } = getPagination(query);
    const keyword = resolveKeyword(query);
    const qb = this.courseRepo
      .createQueryBuilder('course')
      .leftJoinAndSelect('course.school', 'school');

    if (query.category) {
      qb.andWhere('course.category = :category', { category: query.category });
    }
    if (query.region) {
      qb.andWhere('course.region = :region', { region: query.region });
    }
    if (query.mode) {
      qb.andWhere('course.mode = :mode', { mode: query.mode });
    }
    if (query.schoolId) {
      qb.andWhere('course.schoolId = :schoolId', { schoolId: query.schoolId });
    }
    if (keyword) {
      qb.andWhere(
        `(
          course.title LIKE :kw
          OR course.tags LIKE :kw
          OR course.summary LIKE :kw
          OR course.category LIKE :kw
          OR course.badge LIKE :kw
          OR school.name LIKE :kw
        )`,
        { kw: likeContains(keyword) },
      );
    }
    if (publicOnly) {
      qb.andWhere('course.status = :status', { status: 1 });
    } else if (query.status !== undefined) {
      qb.andWhere('course.status = :status', { status: query.status });
    }

    qb.orderBy('course.id', 'DESC').skip(skip).take(take);

    const [list, total] = await qb.getManyAndCount();
    return paginatedResponse(list, total, page, pageSize);
  }

  async findOne(id: number) {
    const course = await this.courseRepo.findOne({
      where: { id },
      relations: ['school'],
    });
    if (!course) {
      throw new NotFoundException('课程不存在');
    }
    return course;
  }

  async create(dto: CreateCourseDto) {
    const schoolId = await this.resolveSchoolId(dto.schoolId);
    const course = this.courseRepo.create({ ...dto, schoolId });
    const saved = await this.courseRepo.save(course);
    await this.refreshSchoolCourseCount(saved.schoolId);
    return this.findOne(saved.id);
  }

  async update(id: number, dto: UpdateCourseDto) {
    const course = await this.findOne(id);
    const prevSchoolId = course.schoolId;
    const { schoolId, ...rest } = dto;
    Object.assign(course, rest);
    if (schoolId !== undefined) {
      course.schoolId = await this.resolveSchoolId(schoolId);
    }
    const saved = await this.courseRepo.save(course);
    await this.refreshSchoolCourseCount(prevSchoolId);
    if (saved.schoolId !== prevSchoolId) {
      await this.refreshSchoolCourseCount(saved.schoolId);
    }
    return this.findOne(saved.id);
  }

  async remove(id: number) {
    const course = await this.findOne(id);
    const schoolId = course.schoolId;
    await this.courseRepo.softRemove(course);
    await this.refreshSchoolCourseCount(schoolId);
    return { id };
  }

  private async schoolRequired() {
    const settings = await this.getSiteSettings();
    return settings.requireSchool;
  }

  /** 开关打开时必须有机构；关闭时 schoolId 可空。传入机构时校验存在。 */
  private async resolveSchoolId(schoolId: number | null | undefined) {
    const normalized =
      schoolId === undefined || schoolId === null || Number(schoolId) === 0
        ? null
        : Number(schoolId);
    const required = await this.schoolRequired();
    if (required && !normalized) {
      throw new BadRequestException('已开启关联机构，请选择所属机构');
    }
    if (normalized) {
      const school = await this.schoolRepo.findOne({ where: { id: normalized } });
      if (!school) {
        throw new BadRequestException('所选机构不存在');
      }
    }
    return normalized;
  }

  /** 按上架课程数回写机构 course_count */
  async refreshSchoolCourseCount(schoolId: number | null) {
    if (!schoolId) return;
    const count = await this.courseRepo.count({
      where: { schoolId, status: 1 },
    });
    await this.schoolRepo.update({ id: schoolId }, { courseCount: count });
  }
}
