import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ChatService } from './chat.service';
import { UpdateAgentSettingsDto } from './dto/chat.dto';

@Controller('admin/agent-settings')
@UseGuards(JwtAuthGuard)
export class ChatAdminController {
  constructor(private readonly chatService: ChatService) {}

  @Get()
  getSettings() {
    return this.chatService.getAdminSettings();
  }

  @Put()
  updateSettings(@Body() dto: UpdateAgentSettingsDto) {
    return this.chatService.updateSettings(dto);
  }
}
