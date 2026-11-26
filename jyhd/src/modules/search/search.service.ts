import { Injectable } from '@nestjs/common';
import { paginatedResponse } from '../../common/utils/pagination';
import { resolveKeyword } from '../../common/utils/like';
import { CoursesService } from '../courses/courses.service';
import { SchoolsService } from '../schools/schools.service';
import { QuerySearchDto } from './dto/search.dto';

@Injectable()
export class SearchService {
  constructor(
    private readonly coursesService: CoursesService,
    private readonly schoolsService: SchoolsService,
  ) {}

  async search(query: QuerySearchDto) {
    const q = resolveKeyword({ q: query.q });
    if (!q) {
      return {
        q: '',
        courses: paginatedResponse([], 0, 1, 12),
        schools: paginatedResponse([], 0, 1, 8),
      };
    }

    const [courses, schools] = await Promise.all([
      this.coursesService.findAll({ keyword: q, page: 1, pageSize: 12 }, true),
      this.schoolsService.findAll({ keyword: q, page: 1, pageSize: 8 }),
    ]);

    return { q, courses, schools };
  }
}
