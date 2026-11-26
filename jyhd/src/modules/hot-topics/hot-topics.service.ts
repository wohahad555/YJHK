import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateHotTopicDto, UpdateHotTopicDto } from './dto/hot-topic.dto';
import { HotTopic } from './hot-topic.entity';

const DEFAULT_TOPICS: Array<Partial<HotTopic>> = [
  {
    title: '成人高考报名季',
    subtitle: '咨询顾问一对一规划',
    icon: 'i-lucide-flame',
    tone: 'gold',
    link: '/courses?category=学历提升',
    sort: 1,
    enabled: 1,
  },
  {
    title: '教师资格证',
    subtitle: '笔试面试全程答疑',
    icon: 'i-lucide-calendar',
    tone: 'brand',
    link: '/courses?category=职业资格',
    sort: 2,
    enabled: 1,
  },
  {
    title: '电工证复审换证',
    subtitle: '就近安排考场',
    icon: 'i-lucide-shield-check',
    tone: 'brand',
    link: '/courses?category=职业资格',
    sort: 3,
    enabled: 1,
  },
  {
    title: '秋季学历提升',
    subtitle: '国开 · 成考 · 自考',
    icon: 'i-lucide-book-open',
    tone: 'gold',
    link: '/courses?category=学历提升',
    sort: 4,
    enabled: 1,
  },
];

@Injectable()
export class HotTopicsService implements OnModuleInit {
  constructor(
    @InjectRepository(HotTopic)
    private readonly topicRepo: Repository<HotTopic>,
  ) {}

  async onModuleInit() {
    const count = await this.topicRepo.count();
    if (count === 0) {
      await this.topicRepo.save(DEFAULT_TOPICS.map((row) => this.topicRepo.create(row)));
    }
  }

  findPublic() {
    return this.topicRepo.find({
      where: { enabled: 1 },
      order: { sort: 'ASC', id: 'ASC' },
    });
  }

  findAll() {
    return this.topicRepo.find({
      order: { sort: 'ASC', id: 'ASC' },
    });
  }

  async create(dto: CreateHotTopicDto) {
    const row = this.topicRepo.create({
      title: dto.title,
      subtitle: dto.subtitle ?? null,
      icon: dto.icon ?? 'i-lucide-flame',
      tone: dto.tone ?? 'brand',
      link: dto.link ?? '/courses',
      sort: dto.sort ?? 0,
      enabled: dto.enabled ?? 1,
    });
    return this.topicRepo.save(row);
  }

  async update(id: number, dto: UpdateHotTopicDto) {
    const row = await this.topicRepo.findOne({ where: { id } });
    if (!row) throw new NotFoundException('热门主题不存在');
    Object.assign(row, dto);
    return this.topicRepo.save(row);
  }

  async remove(id: number) {
    const row = await this.topicRepo.findOne({ where: { id } });
    if (!row) throw new NotFoundException('热门主题不存在');
    await this.topicRepo.remove(row);
    return { id };
  }
}
