import {
  BadRequestException,
  Controller,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { extname } from 'path';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OssService } from './oss.service';

const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const ALLOWED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

const ALLOWED_FOLDERS = new Set([
  'admin',
  'articles',
  'banners',
  'courses',
  'schools',
]);

@Controller('admin/upload')
@UseGuards(JwtAuthGuard)
export class OssAdminController {
  constructor(private readonly ossService: OssService) {}

  @Post('image')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (!ALLOWED_MIME.has(file.mimetype)) {
          return cb(
            new BadRequestException('仅支持 jpg/png/webp/gif 图片') as never,
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  async uploadImage(
    @UploadedFile() file: Express.Multer.File,
    @Query('folder') folder?: string,
  ) {
    if (!file) {
      throw new BadRequestException('请上传图片文件');
    }

    const ext = (extname(file.originalname) || '').toLowerCase();
    if (!ALLOWED_EXT.has(ext)) {
      throw new BadRequestException('文件扩展名不支持，仅 jpg/png/webp/gif');
    }
    if (!ALLOWED_MIME.has(file.mimetype)) {
      throw new BadRequestException('仅支持 jpg/png/webp/gif 图片');
    }

    const safeFolder =
      folder && ALLOWED_FOLDERS.has(folder) ? folder : 'articles';

    return this.ossService.uploadImage(file, safeFolder);
  }
}
