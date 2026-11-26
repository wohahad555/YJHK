import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import {
  CreateCourseDto,
  QueryCourseDto,
  UpdateCourseDto,
  UpdateCourseSettingsDto,
} from './dto/course.dto';
import { CoursesService } from './courses.service';

@Controller('admin/courses')
@UseGuards(JwtAuthGuard)
export class CoursesAdminController {
  constructor(private readonly coursesService: CoursesService) {}

  @Get('settings')
  getSettings() {
    return this.coursesService.getSiteSettings();
  }

  @Put('settings')
  updateSettings(@Body() body: UpdateCourseSettingsDto) {
    return this.coursesService.updateSiteSettings(body.requireSchool);
  }

  @Get()
  findAll(@Query() query: QueryCourseDto) {
    return this.coursesService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.coursesService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateCourseDto) {
    return this.coursesService.create(dto);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCourseDto,
  ) {
    return this.coursesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.coursesService.remove(id);
  }
}
