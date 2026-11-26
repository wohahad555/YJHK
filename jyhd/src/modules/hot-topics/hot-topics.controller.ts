import { Controller, Get } from '@nestjs/common';
import { HotTopicsService } from './hot-topics.service';

@Controller('hot-topics')
export class HotTopicsController {
  constructor(private readonly hotTopicsService: HotTopicsService) {}

  @Get()
  findPublic() {
    return this.hotTopicsService.findPublic();
  }
}
