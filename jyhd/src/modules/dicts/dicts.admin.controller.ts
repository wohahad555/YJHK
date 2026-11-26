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
import { DictsService } from './dicts.service';
import { CreateDictDto, QueryDictDto, UpdateDictDto } from './dto/dict.dto';

@Controller('admin/dicts')
@UseGuards(JwtAuthGuard)
export class DictsAdminController {
  constructor(private readonly dictsService: DictsService) {}

  @Get('types')
  getTypes() {
    return this.dictsService.getTypes();
  }

  @Get()
  findAll(@Query() query: QueryDictDto) {
    return this.dictsService.findAll(query);
  }

  @Post()
  create(@Body() dto: CreateDictDto) {
    return this.dictsService.create(dto);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDictDto,
  ) {
    return this.dictsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.dictsService.remove(id);
  }
}
