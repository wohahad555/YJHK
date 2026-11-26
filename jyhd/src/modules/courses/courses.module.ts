import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { School } from '../schools/school.entity';
import { Course } from './course.entity';
import { SiteSetting } from './site-setting.entity';
import { CoursesAdminController } from './courses.admin.controller';
import { CoursesController } from './courses.controller';
import { CoursesService } from './courses.service';

@Module({
  imports: [TypeOrmModule.forFeature([Course, School, SiteSetting])],
  controllers: [CoursesController, CoursesAdminController],
  providers: [CoursesService],
  exports: [CoursesService],
})
export class CoursesModule {}
