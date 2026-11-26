import { ConfigService } from '@nestjs/config';
import { OssService } from './oss.service';

describe('OssService.buildPublicUrl', () => {
  it('uses the externally reachable API URL in production', () => {
    const service = new OssService(
      new ConfigService({
        NODE_ENV: 'production',
        APP_PUBLIC_URL: 'https://api.example.com/',
      }),
    );

    expect(service.buildPublicUrl('banners/cover.png')).toBe(
      'https://api.example.com/api/files/banners/cover.png',
    );
  });

  it('rejects a local production URL instead of returning an unusable image URL', () => {
    const service = new OssService(
      new ConfigService({
        NODE_ENV: 'production',
        APP_PUBLIC_URL: 'http://localhost:3001',
      }),
    );

    expect(() => service.buildPublicUrl('banners/cover.png')).toThrow(
      '生产环境 APP_PUBLIC_URL 不能指向 localhost 或本机地址',
    );
  });

  it('keeps the localhost default for development', () => {
    const service = new OssService(
      new ConfigService({
        NODE_ENV: 'development',
        PORT: 3001,
      }),
    );

    expect(service.buildPublicUrl('banners/cover.png')).toBe(
      'http://localhost:3001/api/files/banners/cover.png',
    );
  });
});
