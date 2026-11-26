import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { School } from './school.entity';
import { SchoolsAdminController } from './schools.admin.controller';
import { SchoolsController } from './schools.controller';
import { SchoolsService } from './schools.service';

@Module({
  imports: [TypeOrmModule.forFeature([School])],
  controllers: [SchoolsController, SchoolsAdminController],
  providers: [SchoolsService],
  exports: [SchoolsService],
})
export class SchoolsModule {}
