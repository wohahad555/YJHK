import { Controller, Get, Query } from '@nestjs/common';
import { QuerySearchDto } from './dto/search.dto';
import { SearchService } from './search.service';

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  search(@Query() query: QuerySearchDto) {
    return this.searchService.search(query);
  }
}
