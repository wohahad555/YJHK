import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AdminModule } from './modules/admin/admin.module';
import { ArticlesModule } from './modules/articles/articles.module';
import { BannersModule } from './modules/banners/banners.module';
import { ChatModule } from './modules/chat/chat.module';
import { CoursesModule } from './modules/courses/courses.module';
import { DictsModule } from './modules/dicts/dicts.module';
import { FeedbackModule } from './modules/feedback/feedback.module';
import { HotTopicsModule } from './modules/hot-topics/hot-topics.module';
import { LeadsModule } from './modules/leads/leads.module';
import { NotifyModule } from './modules/notify/notify.module';
import { OssModule } from './modules/oss/oss.module';
import { SchoolsModule } from './modules/schools/schools.module';
import { SearchModule } from './modules/search/search.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60_000,
        limit: 120,
      },
    ]),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const username = config.get<string>('DB_USER');
        const password = config.get<string>('DB_PASSWORD');
        if (!username || password === undefined) {
          throw new Error('DB_USER and DB_PASSWORD must be configured');
        }

        return {
          type: 'mysql' as const,
          host: config.get<string>('DB_HOST', 'localhost'),
          port: Number(config.get('DB_PORT', 3306)),
          username,
          password,
          database: config.get<string>('DB_NAME', 'jyqd'),
          autoLoadEntities: true,
          synchronize: config.get('NODE_ENV') !== 'production',
          timezone: '+08:00',
          charset: 'utf8mb4',
        };
      },
    }),
    NotifyModule,
    DictsModule,
    SchoolsModule,
    CoursesModule,
    ChatModule,
    LeadsModule,
    ArticlesModule,
    BannersModule,
    HotTopicsModule,
    FeedbackModule,
    OssModule,
    SearchModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
