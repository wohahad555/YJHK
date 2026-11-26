import {
  BadRequestException,
  Injectable,
  Logger,
  OnModuleInit,
  ServiceUnavailableException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { NotifyService } from '../notify/notify.service';
import { AgentSettings } from './agent-settings.entity';
import { ArkService } from './ark.service';
import {
  filterModelOutput,
  hasValidContact,
  normalizeLeadField,
} from './content-filter';
import {
  ChatRequestDto,
  EndChatDto,
  UpdateAgentSettingsDto,
} from './dto/chat.dto';
import {
  CHANNEL_FIXED,
  DEFAULT_SYSTEM_PROMPT,
  DEFAULT_WELCOME,
  EXTRACT_LEAD_SYSTEM_PROMPT,
  LEAD_NEED_CONTACT_REPLY,
  LEAD_SAVED_REPLY,
} from './save-lead.constants';
import { YjhkLead } from './yjhk-lead.entity';

/** 控制上下文长度：最近 N 条消息（含 user/assistant），过大易拖慢首包 */
const MAX_HISTORY = 12;
/** 单条消息截断，避免长回复反复进入上下文 */
const MAX_MSG_CHARS = 800;
const OLD_PROMPT_MARKERS = [
  '优进好课」网站的在线教育咨询顾问',
  '立刻调用save_lead',
  '调用save_lead工具',
  '不要承诺已经登记',
];

export interface ChatStreamEmitter {
  delta: (text: string) => void;
  reset: () => void;
  done: (meta?: { leadSaved?: boolean }) => void;
  error: (message: string) => void;
}

@Injectable()
export class ChatService implements OnModuleInit {
  private readonly logger = new Logger(ChatService.name);

  constructor(
    @InjectRepository(AgentSettings)
    private readonly settingsRepo: Repository<AgentSettings>,
    @InjectRepository(YjhkLead)
    private readonly leadRepo: Repository<YjhkLead>,
    private readonly dataSource: DataSource,
    private readonly arkService: ArkService,
    private readonly notifyService: NotifyService,
  ) {}

  async onModuleInit() {
    await this.dataSource.query(`
      CREATE TABLE IF NOT EXISTS agent_settings (
        id bigint NOT NULL AUTO_INCREMENT,
        enabled tinyint NOT NULL DEFAULT 1,
        welcome_message text NOT NULL,
        system_prompt text NOT NULL,
        temperature decimal(3,2) NOT NULL DEFAULT 0.70,
        max_tokens int NOT NULL DEFAULT 1024,
        updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        PRIMARY KEY (id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    await this.dataSource.query(`
      CREATE TABLE IF NOT EXISTS yjhk_lead (
        id bigint NOT NULL AUTO_INCREMENT,
        name varchar(50) NOT NULL DEFAULT '无',
        phone varchar(30) NOT NULL DEFAULT '无',
        wechat varchar(80) NOT NULL DEFAULT '无',
        area varchar(100) NOT NULL DEFAULT '无',
        remark text NOT NULL,
        channel varchar(100) NOT NULL DEFAULT '优进HK网站AI客服',
        session_id varchar(64) DEFAULT NULL,
        status varchar(20) NOT NULL DEFAULT '待跟进',
        chat_history mediumtext,
        archive_reason varchar(20) DEFAULT NULL,
        create_time datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        PRIMARY KEY (id),
        UNIQUE KEY UQ_yjhk_lead_session_id (session_id),
        KEY IDX_yjhk_lead_phone (phone),
        KEY IDX_yjhk_lead_status (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    await this.ensureYjhkLeadColumns();
    await this.ensureSettings();
  }

  private async ensureYjhkLeadColumns() {
    const alters = [
      `ALTER TABLE yjhk_lead ADD COLUMN session_id varchar(64) DEFAULT NULL`,
      `ALTER TABLE yjhk_lead ADD COLUMN status varchar(20) NOT NULL DEFAULT '待跟进'`,
      `ALTER TABLE yjhk_lead ADD COLUMN chat_history mediumtext`,
      `ALTER TABLE yjhk_lead ADD COLUMN archive_reason varchar(20) DEFAULT NULL`,
      `ALTER TABLE yjhk_lead ADD COLUMN updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)`,
      `ALTER TABLE yjhk_lead ADD UNIQUE KEY UQ_yjhk_lead_session_id (session_id)`,
    ];
    for (const sql of alters) {
      try {
        await this.dataSource.query(sql);
      } catch {
        /* 列/索引已存在则忽略 */
      }
    }
  }

  private async ensureSettings(): Promise<AgentSettings> {
    const rows = await this.settingsRepo.find({
      order: { id: 'ASC' },
      take: 1,
    });
    let row = rows[0];
    if (!row) {
      row = this.settingsRepo.create({
        enabled: 1,
        welcomeMessage: DEFAULT_WELCOME,
        systemPrompt: DEFAULT_SYSTEM_PROMPT,
        temperature: 0.7,
        maxTokens: 1024,
      });
      return this.settingsRepo.save(row);
    }

    let dirty = false;
    if (OLD_PROMPT_MARKERS.some((m) => row.systemPrompt.includes(m))) {
      row.systemPrompt = DEFAULT_SYSTEM_PROMPT;
      dirty = true;
    }
    if (
      row.welcomeMessage.includes('优进好课智能顾问') ||
      row.welcomeMessage.includes('优进HK招生咨询客服，可以帮您了解课程报名')
    ) {
      row.welcomeMessage = DEFAULT_WELCOME;
      dirty = true;
    }
    if (dirty) {
      row = await this.settingsRepo.save(row);
    }
    return row;
  }

  async getPublicConfig() {
    const row = await this.ensureSettings();
    return {
      enabled: Number(row.enabled) === 1,
      welcomeMessage: row.welcomeMessage,
    };
  }

  async getAdminSettings() {
    const row = await this.ensureSettings();
    return {
      id: row.id,
      enabled: Number(row.enabled) === 1,
      welcomeMessage: row.welcomeMessage,
      systemPrompt: row.systemPrompt,
      temperature: Number(row.temperature),
      maxTokens: row.maxTokens,
      updatedAt: row.updatedAt,
      arkConfigured: this.isArkConfigured(),
    };
  }

  private isArkConfigured(): boolean {
    const apiKey = (process.env.ARK_API_KEY || '').trim();
    const modelId = (process.env.ARK_MODEL_ID || '').trim();
    return Boolean(apiKey && modelId);
  }

  async updateSettings(dto: UpdateAgentSettingsDto) {
    const row = await this.ensureSettings();
    if (dto.enabled !== undefined) row.enabled = dto.enabled ? 1 : 0;
    if (dto.welcomeMessage !== undefined) {
      row.welcomeMessage = dto.welcomeMessage.trim();
    }
    if (dto.systemPrompt !== undefined) {
      row.systemPrompt = dto.systemPrompt.trim();
    }
    if (dto.temperature !== undefined) row.temperature = dto.temperature;
    if (dto.maxTokens !== undefined) row.maxTokens = dto.maxTokens;
    await this.settingsRepo.save(row);
    return this.getAdminSettings();
  }

  private buildHistory(
    messages: { role: string; content: string }[],
    requireLastUser = true,
  ) {
    const history = messages
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .slice(-MAX_HISTORY)
      .map((m) => {
        let content = m.content.trim();
        if (content.length > MAX_MSG_CHARS) {
          content = `${content.slice(0, MAX_MSG_CHARS)}…`;
        }
        return {
          role: m.role as 'user' | 'assistant',
          content,
        };
      })
      .filter((m) => m.content);

    if (!history.length) {
      throw new BadRequestException('请输入有效消息');
    }
    if (requireLastUser) {
      const last = history[history.length - 1];
      if (last.role !== 'user') {
        throw new BadRequestException('最后一条消息须为用户发送');
      }
    }
    return history;
  }

  private async findBySessionId(sessionId?: string | null) {
    if (!sessionId) return null;
    return this.leadRepo.findOne({ where: { sessionId } });
  }

  async chat(dto: ChatRequestDto) {
    const settings = await this.ensureSettings();
    if (Number(settings.enabled) !== 1) {
      throw new ServiceUnavailableException(
        '智能咨询暂未开放，请稍后再试或拨打热线',
      );
    }
    if (await this.findBySessionId(dto.sessionId)) {
      throw new BadRequestException('本会话已结束，请关闭后重新打开咨询窗口');
    }

    const history = this.buildHistory(dto.messages);
    const result = await this.arkService.chatCompletions({
      messages: [
        { role: 'system', content: settings.systemPrompt },
        ...history,
      ],
      temperature: Number(settings.temperature),
      maxTokens: settings.maxTokens,
    });

    return {
      reply: filterModelOutput(
        result.content || '抱歉，暂时无法回复，请稍后再试。',
      ),
      sessionId: dto.sessionId || null,
      leadSaved: false,
    };
  }

  async chatStream(dto: ChatRequestDto, emit: ChatStreamEmitter): Promise<void> {
    const settings = await this.ensureSettings();
    if (Number(settings.enabled) !== 1) {
      emit.error('智能咨询暂未开放，请稍后再试或拨打热线');
      return;
    }
    if (await this.findBySessionId(dto.sessionId)) {
      emit.error('本会话已结束，请关闭后重新打开咨询窗口');
      return;
    }

    let history;
    try {
      history = this.buildHistory(dto.messages);
    } catch (e) {
      emit.error(e instanceof Error ? e.message : '请输入有效消息');
      return;
    }

    let streamedAny = false;
    try {
      for await (const ev of this.arkService.streamChatCompletions({
        messages: [
          { role: 'system', content: settings.systemPrompt },
          ...history,
        ],
        temperature: Number(settings.temperature),
        maxTokens: settings.maxTokens,
      })) {
        if (ev.type === 'delta') {
          streamedAny = true;
          emit.delta(ev.text);
        } else if (ev.type === 'finished') {
          if (!streamedAny) {
            const text = filterModelOutput(
              ev.content?.trim() || '抱歉，暂时无法回复，请稍后再试。',
            );
            // 兜底整段一次下发，不做人为逐字延时
            emit.delta(text);
          }
          emit.done({ leadSaved: false });
        }
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : '对话服务异常，请稍后重试';
      this.logger.error(`chatStream 失败: ${msg}`);
      emit.error(msg);
    }
  }

  /**
   * 结束/归档会话：提取线索 → 有效性校验 → 入库 + 企微
   * 有效：手机号或微信号至少一项不为「无」；无效：不入库、不推企微（同 session_id 仅入库一次）
   */
  async endChat(dto: EndChatDto) {
    const sessionId = dto.sessionId?.trim() || '';
    const reason = dto.reason || 'manual';

    if (sessionId) {
      const existed = await this.findBySessionId(sessionId);
      if (existed) {
        return {
          ended: true,
          alreadyEnded: true,
          leadSaved: false,
          reply: LEAD_SAVED_REPLY,
          leadId: existed.id,
        };
      }
    }

    const history = this.buildHistory(dto.messages, false);
    const hasUserMsg = history.some((m) => m.role === 'user');
    if (!hasUserMsg) {
      return {
        ended: true,
        alreadyEnded: false,
        leadSaved: false,
        reply: '本次暂无有效咨询内容。',
        skipped: true,
      };
    }

    const fields = await this.extractLeadFromMessages(history);

    // 手机号、微信号全部为「无」→ 无效线索：不入库、不推企微
    if (!hasValidContact(fields.phone, fields.wechat)) {
      this.logger.log(
        `无效线索已丢弃 session=${sessionId || '-'} reason=${reason} phone=${fields.phone} wechat=${fields.wechat}`,
      );
      if (reason === 'manual') {
        return {
          ended: false,
          alreadyEnded: false,
          leadSaved: false,
          needContact: true,
          reply: LEAD_NEED_CONTACT_REPLY,
          extracted: fields,
        };
      }
      return {
        ended: true,
        alreadyEnded: false,
        leadSaved: false,
        discarded: true,
        reply: '本次未留下有效联系方式，未登记线索。',
        extracted: fields,
      };
    }

    const saved = await this.saveLeadFields({
      ...fields,
      sessionId: sessionId || null,
      chatHistory: history,
      archiveReason: reason,
    });

    if (!saved.ok) {
      if (saved.duplicate) {
        return {
          ended: true,
          alreadyEnded: true,
          leadSaved: false,
          reply: LEAD_SAVED_REPLY,
          leadId: saved.leadId,
        };
      }
      throw new BadRequestException(saved.error || '线索保存失败');
    }

    return {
      ended: true,
      alreadyEnded: false,
      leadSaved: true,
      leadId: saved.leadId,
      reply: LEAD_SAVED_REPLY,
      extracted: fields,
    };
  }

  private async extractLeadFromMessages(
    history: Array<{ role: 'user' | 'assistant'; content: string }>,
  ) {
    const local = this.extractLeadLocally(history);
    let fromModel: Partial<typeof local> = {};

    try {
      const transcript = history
        .map((m) => `${m.role === 'user' ? '访客' : '客服'}：${m.content}`)
        .join('\n');
      const result = await this.arkService.chatCompletions({
        messages: [
          { role: 'system', content: EXTRACT_LEAD_SYSTEM_PROMPT },
          {
            role: 'user',
            content: `请抽取以下对话中的线索字段：\n${transcript}`,
          },
        ],
        temperature: 0.1,
        maxTokens: 512,
      });
      fromModel = this.parseExtractJson(result.content || '');
    } catch (err) {
      this.logger.warn(
        `线索模型抽取失败，回退本地规则: ${err instanceof Error ? err.message : err}`,
      );
    }

    return {
      name: this.pickField(fromModel.name, local.name),
      phone: this.pickPhone(fromModel.phone, local.phone),
      wechat: this.pickField(fromModel.wechat, local.wechat),
      area: this.pickField(fromModel.area, local.area),
      remark: this.pickField(fromModel.remark, local.remark, '咨询课程报名'),
      channel: CHANNEL_FIXED,
    };
  }

  private extractLeadLocally(
    history: Array<{ role: 'user' | 'assistant'; content: string }>,
  ) {
    const userText = history
      .filter((m) => m.role === 'user')
      .map((m) => m.content)
      .join('\n');
    const allText = history.map((m) => m.content).join('\n');

    const phoneMatch = userText.match(/1[3-9]\d{9}/);
    const phone = phoneMatch ? phoneMatch[0] : '无';

    let wechat = '无';
    const wechatMatch = userText.match(
      /(?:微信|微信号|vx|VX|Wx|wx)[:：\s]*([A-Za-z][\w-]{5,19}|\w{6,20})/,
    );
    if (wechatMatch?.[1] && !/^1[3-9]\d{9}$/.test(wechatMatch[1])) {
      wechat = wechatMatch[1];
    }

    let name = '无';
    const nameMatch = userText.match(
      /(?:我叫|姓名[:：]?|我是)\s*([^\s，,。！!？?]{1,10})/,
    );
    if (nameMatch?.[1] && !/^1[3-9]\d{9}$/.test(nameMatch[1])) {
      name = nameMatch[1];
    }

    let area = '无';
    const areaMatch = allText.match(
      /([\u4e00-\u9fa5]{2,8}(?:省|市|区|县|州))/,
    );
    if (areaMatch?.[1]) area = areaMatch[1];

    const remark =
      userText.replace(/1[3-9]\d{9}/g, '').trim().slice(0, 200) || '无';

    return { name, phone, wechat, area, remark };
  }

  private parseExtractJson(raw: string): Record<string, string> {
    const text = String(raw || '').trim();
    const fence = text.match(/\{[\s\S]*\}/);
    const jsonStr = fence ? fence[0] : text;
    try {
      const obj = JSON.parse(jsonStr) as Record<string, unknown>;
      return {
        name: normalizeLeadField(obj.name),
        phone: normalizeLeadField(obj.phone),
        wechat: normalizeLeadField(obj.wechat),
        area: normalizeLeadField(obj.area),
        remark: normalizeLeadField(obj.remark, '无'),
      };
    } catch {
      return {};
    }
  }

  private pickField(
    preferred?: string,
    fallback?: string,
    defaultValue = '无',
  ): string {
    const a = normalizeLeadField(preferred, '无');
    if (a !== '无') return a;
    const b = normalizeLeadField(fallback, '无');
    if (b !== '无') return b;
    return defaultValue;
  }

  private pickPhone(preferred?: string, fallback?: string): string {
    const normalizePhone = (v?: string) => {
      const s = normalizeLeadField(v, '无');
      if (s === '无') return '无';
      const digits = s.replace(/[\s-]/g, '');
      return /^1[3-9]\d{9}$/.test(digits) ? digits : '无';
    };
    const a = normalizePhone(preferred);
    if (a !== '无') return a;
    return normalizePhone(fallback);
  }

  private async saveLeadFields(fields: {
    name: string;
    phone: string;
    wechat: string;
    area: string;
    remark: string;
    sessionId: string | null;
    chatHistory: Array<{ role: string; content: string }>;
    archiveReason: string;
  }): Promise<{
    ok: boolean;
    error?: string;
    leadId?: number;
    duplicate?: boolean;
  }> {
    if (fields.sessionId) {
      const existed = await this.findBySessionId(fields.sessionId);
      if (existed) {
        return { ok: false, duplicate: true, leadId: existed.id };
      }
    }

    try {
      const lead = await this.leadRepo.save(
        this.leadRepo.create({
          name: fields.name,
          phone: fields.phone,
          wechat: fields.wechat,
          area: fields.area,
          remark: fields.remark,
          channel: CHANNEL_FIXED,
          sessionId: fields.sessionId,
          status: '待跟进',
          chatHistory: JSON.stringify(fields.chatHistory),
          archiveReason: fields.archiveReason,
        }),
      );

      await this.notifyService.sendAiLeadNotify({
        name: lead.name,
        phone: lead.phone,
        wechat: lead.wechat,
        area: lead.area,
        remark: lead.remark,
        channel: lead.channel || CHANNEL_FIXED,
        createTime: lead.createTime || new Date(),
      });

      this.logger.log(
        `AI线索已保存 id=${lead.id} session=${fields.sessionId} reason=${fields.archiveReason}`,
      );
      return { ok: true, leadId: lead.id };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/Duplicate|ER_DUP_ENTRY/i.test(msg) && fields.sessionId) {
        const existed = await this.findBySessionId(fields.sessionId);
        return {
          ok: false,
          duplicate: true,
          leadId: existed?.id,
          error: '会话已归档',
        };
      }
      this.logger.error(`save_lead 失败: ${msg}`);
      return { ok: false, error: '线索保存失败' };
    }
  }

}
