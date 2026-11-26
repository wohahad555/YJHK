import {
  Column,
  CreateDateColumn,
  Entity,
  Generated,
  Index,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { bigintTransformer } from '../../common/transformers/bigint.transformer';

@Entity('yjhk_lead')
export class YjhkLead {
  @PrimaryColumn({
    type: 'bigint',
    transformer: bigintTransformer,
  })
  @Generated('increment')
  id: number;

  @Column({ type: 'varchar', length: 50, default: '无' })
  name: string;

  @Index()
  @Column({ type: 'varchar', length: 30, default: '无' })
  phone: string;

  @Column({ type: 'varchar', length: 80, default: '无' })
  wechat: string;

  @Column({ type: 'varchar', length: 100, default: '无' })
  area: string;

  @Column({ type: 'text' })
  remark: string;

  @Column({ type: 'varchar', length: 100, default: '优进HK网站AI客服' })
  channel: string;

  @Index({ unique: true })
  @Column({ name: 'session_id', type: 'varchar', length: 64, nullable: true })
  sessionId: string | null;

  @Index()
  @Column({ type: 'varchar', length: 20, default: '待跟进' })
  status: string;

  /** 完整会话 JSON：[{role,content}] */
  @Column({ name: 'chat_history', type: 'mediumtext', nullable: true })
  chatHistory: string | null;

  @Column({
    name: 'archive_reason',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  archiveReason: string | null;

  @CreateDateColumn({ name: 'create_time', type: 'datetime' })
  createTime: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}
