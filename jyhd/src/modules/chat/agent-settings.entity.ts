import {
  Column,
  Entity,
  Generated,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { bigintTransformer } from '../../common/transformers/bigint.transformer';

@Entity('agent_settings')
export class AgentSettings {
  @PrimaryColumn({
    type: 'bigint',
    transformer: bigintTransformer,
  })
  @Generated('increment')
  id: number;

  @Column({ type: 'tinyint', default: 1 })
  enabled: number;

  @Column({ name: 'welcome_message', type: 'text' })
  welcomeMessage: string;

  @Column({ name: 'system_prompt', type: 'text' })
  systemPrompt: string;

  @Column({
    type: 'decimal',
    precision: 3,
    scale: 2,
    default: 0.7,
    transformer: {
      to: (v: number) => v,
      from: (v: string | number) => Number(v),
    },
  })
  temperature: number;

  @Column({ name: 'max_tokens', type: 'int', default: 1024 })
  maxTokens: number;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}
