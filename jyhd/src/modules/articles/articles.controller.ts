import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { QueryArticleDto } from './dto/article.dto';
import { ArticlesService } from './articles.service';

@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Get()
  findAll(@Query() query: QueryArticleDto) {
    return this.articlesService.findAll(query, true);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.articlesService.findOne(id);
  }
}
