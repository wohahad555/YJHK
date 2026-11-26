import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article } from '../articles/article.entity';
import { Course } from '../courses/course.entity';
import { Lead } from '../leads/lead.entity';
import { School } from '../schools/school.entity';

@Injectable()
export class StatsService {
  constructor(
    @InjectRepository(School)
    private readonly schoolRepo: Repository<School>,
    @InjectRepository(Course)
    private readonly courseRepo: Repository<Course>,
    @InjectRepository(Lead)
    private readonly leadRepo: Repository<Lead>,
    @InjectRepository(Article)
    private readonly articleRepo: Repository<Article>,
  ) {}

  async getStats() {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const trendStart = new Date();
    trendStart.setHours(0, 0, 0, 0);
    trendStart.setDate(trendStart.getDate() - 29);

    const [
      schoolCount,
      courseCount,
      articleCount,
      leadCount,
      pendingLeadCount,
      todayLeadCount,
      trendRows,
      sourceRows,
      courseRankRows,
      schoolRankRows,
    ] = await Promise.all([
      this.schoolRepo.count(),
      this.courseRepo.count(),
      this.articleRepo.count(),
      this.leadRepo.count(),
      this.leadRepo.count({ where: { status: '待跟进' } }),
      this.leadRepo
        .createQueryBuilder('lead')
        .where('lead.submitted_at >= :todayStart', { todayStart })
        .getCount(),
      this.leadRepo
        .createQueryBuilder('lead')
        .select('DATE(lead.submitted_at)', 'date')
        .addSelect('COUNT(*)', 'count')
        .where('lead.submitted_at >= :trendStart', { trendStart })
        .groupBy('DATE(lead.submitted_at)')
        .orderBy('DATE(lead.submitted_at)', 'ASC')
        .getRawMany(),
      this.leadRepo
        .createQueryBuilder('lead')
        .select("IFNULL(NULLIF(lead.source_type, ''), '未知')", 'name')
        .addSelect('COUNT(*)', 'value')
        .groupBy("IFNULL(NULLIF(lead.source_type, ''), '未知')")
        .orderBy('value', 'DESC')
        .getRawMany(),
      this.leadRepo
        .createQueryBuilder('lead')
        .select("IFNULL(NULLIF(lead.course, ''), '未填写')", 'name')
        .addSelect('COUNT(*)', 'value')
        .groupBy("IFNULL(NULLIF(lead.course, ''), '未填写')")
        .orderBy('value', 'DESC')
        .limit(10)
        .getRawMany(),
      this.schoolRepo
        .createQueryBuilder('school')
        .select('school.name', 'name')
        .addSelect('school.course_count', 'value')
        .orderBy('school.course_count', 'DESC')
        .limit(10)
        .getRawMany(),
    ]);

    const trendMap = new Map(
      trendRows.map((row) => [
        String(row.date).slice(0, 10),
        Number(row.count) || 0,
      ]),
    );
    const trend = [];
    for (let i = 29; i >= 0; i -= 1) {
      const day = new Date();
      day.setHours(0, 0, 0, 0);
      day.setDate(day.getDate() - i);
      const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
      trend.push({
        date: key.slice(5),
        count: trendMap.get(key) || 0,
      });
    }

    return {
      schoolCount,
      courseCount,
      articleCount,
      leadCount,
      pendingLeadCount,
      todayLeadCount,
      trend,
      sourceStats: sourceRows.map((row) => ({
        name: row.name,
        value: Number(row.value) || 0,
      })),
      courseRank: courseRankRows.map((row) => ({
        name: row.name,
        value: Number(row.value) || 0,
      })),
      schoolRank: schoolRankRows.map((row) => ({
        name: row.name,
        value: Number(row.value) || 0,
      })),
    };
  }
}
