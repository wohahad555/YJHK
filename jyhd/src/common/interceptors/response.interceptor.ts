import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';

export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T | null;
}

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse | unknown> {
    const res = context.switchToHttp().getResponse<{
      headersSent?: boolean;
      getHeader?: (name: string) => unknown;
    }>();

    return next.handle().pipe(
      map((data) => {
        const contentType = String(res?.getHeader?.('Content-Type') || '');
        // SSE / 已手动写响应：不再包装 { code, data }
        if (
          res?.headersSent ||
          contentType.includes('text/event-stream')
        ) {
          return data;
        }
        return {
          code: 0,
          message: 'success',
          data: data ?? null,
        };
      }),
    );
  }
}
