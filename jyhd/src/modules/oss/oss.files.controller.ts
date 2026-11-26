import {
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { OssService } from './oss.service';

const ALLOWED_FOLDERS = new Set([
  'admin',
  'articles',
  'banners',
  'courses',
  'schools',
]);

/**
 * 私有 Bucket 图片公网访问代理：
 * GET /api/files/banners/xxx.png
 */
@Controller('files')
export class OssFilesController {
  constructor(private readonly ossService: OssService) {}

  @Get(':folder/:filename')
  async serve(
    @Param('folder') folder: string,
    @Param('filename') filename: string,
    @Res() res: Response,
  ) {
    if (!ALLOWED_FOLDERS.has(folder)) {
      throw new BadRequestException('不允许访问该目录');
    }
    if (
      !filename ||
      filename.includes('..') ||
      filename.includes('/') ||
      filename.includes('\\')
    ) {
      throw new BadRequestException('非法文件名');
    }

    const key = `${folder}/${filename}`;
    try {
      const result = await this.ossService.getObject(key);
      const headers = (result.res?.headers || {}) as Record<string, string>;
      const contentType = headers['content-type'] || 'application/octet-stream';
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(result.content);
    } catch {
      throw new NotFoundException('文件不存在');
    }
  }
}
