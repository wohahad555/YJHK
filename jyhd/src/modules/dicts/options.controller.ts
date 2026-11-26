import { Controller, Get, Query } from '@nestjs/common';
import { DictsService } from './dicts.service';
import { QueryDictDto } from './dto/dict.dto';

@Controller('options')
export class OptionsController {
  constructor(private readonly dictsService: DictsService) {}

  /** 前台/后台共用：按类型取启用中的选项 */
  @Get()
  async getOptions(@Query() query: QueryDictDto) {
    if (query.type) {
      const list = await this.dictsService.findAll({
        type: query.type,
        enabled: 1,
      });
      return list.map((item) => ({
        label: item.label,
        value: item.value,
      }));
    }
    return this.dictsService.findGrouped(true);
  }
}
