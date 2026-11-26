import { Module } from '@nestjs/common';
import { OssAdminController } from './oss.admin.controller';
import { OssFilesController } from './oss.files.controller';
import { OssService } from './oss.service';

@Module({
  controllers: [OssAdminController, OssFilesController],
  providers: [OssService],
  exports: [OssService],
})
export class OssModule {}
