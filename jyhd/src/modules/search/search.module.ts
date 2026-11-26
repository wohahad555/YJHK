import { Module } from '@nestjs/common';
import { CoursesModule } from '../courses/courses.module';
import { SchoolsModule } from '../schools/schools.module';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';

@Module({
  imports: [CoursesModule, SchoolsModule],
  controllers: [SearchController],
  providers: [SearchService],
})
export class SearchModule {}
