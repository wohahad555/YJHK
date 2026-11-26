import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const SOURCE_TYPE_MAP: Record<string, string> = {
  course: '课程详情页',
  school: '机构详情页',
  article: '文章详情页',
  list: '课程列表页',
  news: '资讯列表页',
  schools: '机构列表页',
  certificate: '证书查询页',
  feedback: '投诉建议页',
  partner: '机构入驻页',
  about: '关于我们页',
  search: '搜索页',
  home: '首页',
};

export interface LeadNotifyPayload {
  phone: string;
  course: string;
  sourceTitle?: string | null;
  sourceType?: string | null;
  searchKeyword?: string | null;
  submittedAt: Date;
}

export interface AiLeadNotifyPayload {
  name: string;
  phone: string;
  wechat: string;
  area: string;
  remark: string;
  channel: string;
  createTime: Date;
}

@Injectable()
export class NotifyService {
  private readonly logger = new Logger(NotifyService.name);

  constructor(private readonly config: ConfigService) {}

  maskPhone(phone: string): string {
    if (!phone || phone.length < 7) return phone;
    return `${phone.slice(0, 3)}****${phone.slice(-4)}`;
  }

  formatSourcePage(sourceTitle?: string | null, sourceType?: string | null): string {
    const title = sourceTitle?.trim() || '未知页面';
    const typeLabel = SOURCE_TYPE_MAP[sourceType || ''] || '其他页面';
    return `${title}（${typeLabel}）`;
  }

  formatSubmittedAt(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    const d = new Date(date);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  buildMessage(payload: LeadNotifyPayload): string {
    const keyword = payload.searchKeyword?.trim() || '直接访问';
    return [
      '📢 网站新通知',
      `手机号：${payload.phone}`,
      `意向课程：${payload.course}`,
      `来源页面：${this.formatSourcePage(payload.sourceTitle, payload.sourceType)}`,
      `搜索关键词：${keyword}`,
      `提交时间：${this.formatSubmittedAt(payload.submittedAt)}`,
    ].join('\n');
  }

  buildAiLeadMessage(payload: AiLeadNotifyPayload): string {
    return [
      '📢 AI客服新线索',
      `渠道：${payload.channel}`,
      `姓名：${payload.name}`,
      `手机号：${payload.phone}`,
      `微信号：${payload.wechat}`,
      `地区：${payload.area}`,
      `需求备注：${payload.remark}`,
      `提交时间：${this.formatSubmittedAt(payload.createTime)}`,
    ].join('\n');
  }

  async sendText(content: string): Promise<void> {
    const webhook = this.config.get<string>('WECOM_WEBHOOK_URL');
    if (!webhook) {
      this.logger.warn(`WECOM_WEBHOOK_URL 未配置，跳过通知：\n${content}`);
      return;
    }

    try {
      const res = await fetch(webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          msgtype: 'text',
          text: { content },
        }),
      });
      const body = await res.text();
      if (!res.ok) {
        this.logger.error(`企业微信通知失败: ${res.status} ${body}`);
      }
    } catch (err) {
      this.logger.error(
        `企业微信通知异常: ${err instanceof Error ? err.message : err}`,
      );
    }
  }

  async sendLeadNotify(payload: LeadNotifyPayload): Promise<void> {
    await this.sendText(this.buildMessage(payload));
  }

  async sendAiLeadNotify(payload: AiLeadNotifyPayload): Promise<void> {
    await this.sendText(this.buildAiLeadMessage(payload));
  }
}
