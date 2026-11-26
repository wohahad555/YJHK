import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OSS from 'ali-oss';
import { randomUUID } from 'crypto';
import { extname } from 'path';

@Injectable()
export class OssService {
  private client: OSS | null = null;

  constructor(private readonly config: ConfigService) {}

  private getClient(): OSS {
    if (this.client) return this.client;

    const region = this.config.get<string>('OSS_REGION');
    const bucket = this.config.get<string>('OSS_BUCKET');
    const accessKeyId = this.config.get<string>('OSS_ACCESS_KEY_ID');
    const accessKeySecret = this.config.get<string>('OSS_ACCESS_KEY_SECRET');

    if (!region || !bucket || !accessKeyId || !accessKeySecret) {
      throw new Error('OSS 配置不完整，请检查环境变量');
    }

    this.client = new OSS({
      region,
      bucket,
      accessKeyId,
      accessKeySecret,
    });
    return this.client;
  }

  /** 对外可访问的图片 URL（直连 OSS 或走本机代理） */
  buildPublicUrl(key: string) {
    const publicBase = this.config
      .get<string>('OSS_PUBLIC_BASE_URL')
      ?.replace(/\/$/, '');
    if (publicBase) {
      return `${publicBase}/${key}`;
    }

    // Bucket 若开启「阻止公共访问」，浏览器直连会 403，改为走后端代理
    const useProxy =
      this.config.get<string>('OSS_USE_PROXY', 'true') !== 'false';
    if (useProxy) {
      const configuredAppBase = this.config
        .get<string>('APP_PUBLIC_URL')
        ?.trim();
      const isProduction = this.config.get<string>('NODE_ENV') === 'production';
      if (!configuredAppBase && isProduction) {
        throw new Error('生产环境启用 OSS 图片代理时必须配置 APP_PUBLIC_URL');
      }

      const appBase = (
        configuredAppBase ||
        `http://localhost:${this.config.get('PORT') || 3001}`
      ).replace(/\/$/, '');
      if (isProduction) {
        let hostname: string;
        try {
          hostname = new URL(appBase).hostname;
        } catch {
          throw new Error('生产环境 APP_PUBLIC_URL 必须是有效的绝对 URL');
        }
        if (['localhost', '127.0.0.1', '::1'].includes(hostname)) {
          throw new Error(
            '生产环境 APP_PUBLIC_URL 不能指向 localhost 或本机地址',
          );
        }
      }
      return `${appBase}/api/files/${key}`;
    }

    const region = this.config.get<string>('OSS_REGION');
    const bucket = this.config.get<string>('OSS_BUCKET');
    return `https://${bucket}.${region}.aliyuncs.com/${key}`;
  }

  async uploadImage(file: Express.Multer.File, folder = 'articles') {
    const rawExt = extname(file.originalname || '').toLowerCase();
    const ext = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(rawExt)
      ? rawExt
      : '.jpg';
    const key = `${folder}/${Date.now()}-${randomUUID()}${ext}`;
    const client = this.getClient();
    const url = this.buildPublicUrl(key);

    const headers: Record<string, string> = {
      'Content-Type': file.mimetype,
    };
    // 仅当显式开启时尝试公共读（很多 Bucket 禁止会直接报错）
    if (this.config.get<string>('OSS_OBJECT_ACL') === 'public-read') {
      headers['x-oss-object-acl'] = 'public-read';
    }

    await client.put(key, file.buffer, { headers });

    return {
      url,
      name: key,
    };
  }

  async getObject(key: string) {
    const client = this.getClient();
    return client.get(key);
  }
}
