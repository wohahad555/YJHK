import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HotTopic } from './hot-topic.entity';
import { HotTopicsAdminController } from './hot-topics.admin.controller';
import { HotTopicsController } from './hot-topics.controller';
import { HotTopicsService } from './hot-topics.service';

@Module({
  imports: [TypeOrmModule.forFeature([HotTopic])],
  controllers: [HotTopicsController, HotTopicsAdminController],
  providers: [HotTopicsService],
})
export class HotTopicsModule {}
