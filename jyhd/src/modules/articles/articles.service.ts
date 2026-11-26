import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  getPagination,
  paginatedResponse,
} from '../../common/utils/pagination';
import { Article } from './article.entity';
import {
  CreateArticleDto,
  QueryArticleDto,
  UpdateArticleDto,
} from './dto/article.dto';

@Injectable()
export class ArticlesService {
  constructor(
    @InjectRepository(Article)
    private readonly articleRepo: Repository<Article>,
  ) {}

  async findAll(query: QueryArticleDto, publicOnly = false) {
    const { page, pageSize, skip, take } = getPagination(query);
    const qb = this.articleRepo.createQueryBuilder('article');

    if (query.category) {
      qb.andWhere('article.category = :category', { category: query.category });
    }
    if (query.keyword) {
      qb.andWhere('article.title LIKE :keyword', {
        keyword: `%${query.keyword}%`,
      });
    }
    if (publicOnly) {
      qb.andWhere('article.published_at IS NOT NULL');
    }

    qb.orderBy('article.publishedAt', 'DESC')
      .addOrderBy('article.id', 'DESC')
      .skip(skip)
      .take(take);

    const [list, total] = await qb.getManyAndCount();
    return paginatedResponse(list, total, page, pageSize);
  }

  async findOne(id: number) {
    const article = await this.findOneRaw(id);
    article.views += 1;
    await this.articleRepo.save(article);
    return article;
  }

  async findOneRaw(id: number) {
    const article = await this.articleRepo.findOne({ where: { id } });
    if (!article) {
      throw new NotFoundException('文章不存在');
    }
    return article;
  }

  async findAllAdmin(query: QueryArticleDto) {
    return this.findAll(query, false);
  }

  async create(dto: CreateArticleDto) {
    const article = this.articleRepo.create({
      ...dto,
      publishedAt: dto.publishedAt ? new Date(dto.publishedAt) : null,
    });
    return this.articleRepo.save(article);
  }

  async update(id: number, dto: UpdateArticleDto) {
    const article = await this.findOneRaw(id);

    if (dto.title !== undefined) article.title = dto.title;
    if (dto.category !== undefined) article.category = dto.category;
    if (dto.summary !== undefined) article.summary = dto.summary;
    if (dto.seoTitle !== undefined) article.seoTitle = dto.seoTitle;
    if (dto.seoDescription !== undefined) article.seoDescription = dto.seoDescription;
    if (dto.seoKeywords !== undefined) article.seoKeywords = dto.seoKeywords;
    if (dto.content !== undefined) article.content = dto.content;
    if (dto.cover !== undefined) article.cover = dto.cover;
    if (dto.author !== undefined) article.author = dto.author;
    if (dto.views !== undefined) article.views = dto.views;
    if (Object.prototype.hasOwnProperty.call(dto, 'publishedAt')) {
      article.publishedAt = dto.publishedAt ? new Date(dto.publishedAt) : null;
    }

    return this.articleRepo.save(article);
  }

  async remove(id: number) {
    const article = await this.articleRepo.findOne({ where: { id } });
    if (!article) {
      throw new NotFoundException('文章不存在');
    }
    await this.articleRepo.softRemove(article);
    return { id };
  }
}
