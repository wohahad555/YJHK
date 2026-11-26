import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreateHotTopicDto, UpdateHotTopicDto } from './dto/hot-topic.dto';
import { HotTopicsService } from './hot-topics.service';

@Controller('admin/hot-topics')
@UseGuards(JwtAuthGuard)
export class HotTopicsAdminController {
  constructor(private readonly hotTopicsService: HotTopicsService) {}

  @Get()
  findAll() {
    return this.hotTopicsService.findAll();
  }

  @Post()
  create(@Body() dto: CreateHotTopicDto) {
    return this.hotTopicsService.create(dto);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateHotTopicDto,
  ) {
    return this.hotTopicsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.hotTopicsService.remove(id);
  }
}
