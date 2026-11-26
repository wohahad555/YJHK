import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotifyModule } from '../notify/notify.module';
import { AgentSettings } from './agent-settings.entity';
import { AiLeadsAdminController } from './ai-leads.admin.controller';
import { AiLeadsService } from './ai-leads.service';
import { ArkService } from './ark.service';
import { ChatAdminController } from './chat.admin.controller';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { YjhkLead } from './yjhk-lead.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([AgentSettings, YjhkLead]),
    NotifyModule,
  ],
  controllers: [ChatController, ChatAdminController, AiLeadsAdminController],
  providers: [ChatService, ArkService, AiLeadsService],
  exports: [ChatService, AiLeadsService],
})
export class ChatModule {}
