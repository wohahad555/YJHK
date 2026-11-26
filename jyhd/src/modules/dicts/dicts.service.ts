import {
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { DictItem } from './dict-item.entity';
import { CreateDictDto, QueryDictDto, UpdateDictDto } from './dto/dict.dto';

/** 与前台 jyqd 筛选枚举对齐的默认字典 */
const DEFAULT_DICTS: Array<{
  type: string;
  label: string;
  value: string;
  sort: number;
}> = [
  // 课程分类
  ...[
    '学历提升',
    '职业资格',
    '技能培训',
    'K12辅导',
    '语言培训',
    '兴趣特长',
    '留学服务',
    '考研培训',
  ].map((v, i) => ({
    type: 'course_category',
    label: v,
    value: v,
    sort: i + 1,
  })),
  // 机构分类（前台命名）
  ...[
    '学历教育机构',
    '职业教育机构',
    'K12辅导机构',
    '语言培训机构',
    '兴趣特长机构',
    '留学中介',
  ].map((v, i) => ({
    type: 'school_category',
    label: v,
    value: v,
    sort: i + 1,
  })),
  // 地区
  ...['全国', '北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '西安', '南京', '重庆'].map(
    (v, i) => ({
      type: 'region',
      label: v,
      value: v,
      sort: i + 1,
    }),
  ),
  // 上课形式（前台命名）
  ...['线下面授', '线上直播', '线上录播'].map((v, i) => ({
    type: 'course_mode',
    label: v,
    value: v,
    sort: i + 1,
  })),
  // 文章分类（前台新闻分类）
  ...['报考指南', '政策解读', '平台动态', '行业新闻'].map((v, i) => ({
    type: 'article_category',
    label: v,
    value: v,
    sort: i + 1,
  })),
  // 机构主营标签（常用）
  ...['成人高考', '专升本', '自考', '教师资格', '电工证', '雅思', '二建', '初级会计'].map(
    (v, i) => ({
      type: 'school_tag',
      label: v,
      value: v,
      sort: i + 1,
    }),
  ),
];

export const DICT_TYPE_LABELS: Record<string, string> = {
  course_category: '课程分类',
  school_category: '机构分类',
  region: '地区',
  course_mode: '上课形式',
  article_category: '文章分类',
  school_tag: '机构标签',
};

@Injectable()
export class DictsService implements OnModuleInit {
  constructor(
    @InjectRepository(DictItem)
    private readonly dictRepo: Repository<DictItem>,
  ) {}

  async onModuleInit() {
    await this.ensureDefaults();
  }

  async ensureDefaults() {
    for (const item of DEFAULT_DICTS) {
      const exists = await this.dictRepo.findOne({
        where: { type: item.type, value: item.value },
      });
      if (!exists) {
        await this.dictRepo.save(this.dictRepo.create({ ...item, enabled: 1 }));
      }
    }
  }

  async findAll(query: QueryDictDto = {}) {
    const where: FindOptionsWhere<DictItem> = {};
    if (query.type) where.type = query.type;
    if (query.enabled !== undefined) where.enabled = query.enabled;

    return this.dictRepo.find({
      where,
      order: { type: 'ASC', sort: 'ASC', id: 'ASC' },
    });
  }

  async findGrouped(enabledOnly = true) {
    const list = await this.findAll(
      enabledOnly ? { enabled: 1 } : {},
    );
    const grouped: Record<string, Array<{ label: string; value: string }>> = {};
    for (const item of list) {
      if (!grouped[item.type]) grouped[item.type] = [];
      grouped[item.type].push({ label: item.label, value: item.value });
    }
    return grouped;
  }

  async create(dto: CreateDictDto) {
    const exists = await this.dictRepo.findOne({
      where: { type: dto.type, value: dto.value },
    });
    if (exists) {
      throw new ConflictException('该类型下已存在相同取值');
    }
    const item = this.dictRepo.create({
      type: dto.type,
      label: dto.label,
      value: dto.value,
      sort: dto.sort ?? 0,
      enabled: dto.enabled ?? 1,
    });
    return this.dictRepo.save(item);
  }

  async update(id: number, dto: UpdateDictDto) {
    const item = await this.dictRepo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('字典项不存在');

    if (dto.value && dto.value !== item.value) {
      const exists = await this.dictRepo.findOne({
        where: { type: item.type, value: dto.value },
      });
      if (exists) {
        throw new ConflictException('该类型下已存在相同取值');
      }
    }

    Object.assign(item, dto);
    return this.dictRepo.save(item);
  }

  async remove(id: number) {
    const item = await this.dictRepo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('字典项不存在');
    await this.dictRepo.remove(item);
    return { id };
  }

  getTypes() {
    return Object.entries(DICT_TYPE_LABELS).map(([value, label]) => ({
      value,
      label,
    }));
  }
}
