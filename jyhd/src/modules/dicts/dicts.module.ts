import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DictItem } from './dict-item.entity';
import { DictsAdminController } from './dicts.admin.controller';
import { DictsService } from './dicts.service';
import { OptionsController } from './options.controller';

@Module({
  imports: [TypeOrmModule.forFeature([DictItem])],
  controllers: [OptionsController, DictsAdminController],
  providers: [DictsService],
  exports: [DictsService],
})
export class DictsModule {}
