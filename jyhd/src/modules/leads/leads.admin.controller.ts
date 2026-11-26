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
import { QueryLeadDto, UpdateLeadStatusDto } from './dto/lead.dto';
import { LeadsService } from './leads.service';

@Controller('admin/leads')
@UseGuards(JwtAuthGuard)
export class LeadsAdminController {
  constructor(private readonly leadsService: LeadsService) {}

  @Get()
  findAll(@Query() query: QueryLeadDto) {
    return this.leadsService.findAll(query);
  }

  @Patch(':id')
  async updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLeadStatusDto,
  ) {
    const lead = await this.leadsService.updateStatus(id, dto);
    if (!lead) {
      throw new NotFoundException('线索不存在');
    }
    return lead;
  }
}
