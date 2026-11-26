import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AiLeadsService } from './ai-leads.service';
import { QueryAiLeadDto, UpdateAiLeadStatusDto } from './dto/ai-lead.dto';

@Controller('admin/ai-leads')
@UseGuards(JwtAuthGuard)
export class AiLeadsAdminController {
  constructor(private readonly aiLeadsService: AiLeadsService) {}

  @Get()
  findAll(@Query() query: QueryAiLeadDto) {
    return this.aiLeadsService.findAll(query);
  }

  @Get('export')
  exportAll(@Query() query: QueryAiLeadDto) {
    return this.aiLeadsService.findAllForExport(query);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const row = await this.aiLeadsService.findOne(id);
    if (!row) throw new NotFoundException('线索不存在');
    return row;
  }

  @Patch(':id')
  async updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAiLeadStatusDto,
  ) {
    const row = await this.aiLeadsService.updateStatus(id, dto);
    if (!row) throw new NotFoundException('线索不存在');
    return row;
  }
}
