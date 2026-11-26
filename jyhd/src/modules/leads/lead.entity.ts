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

@Entity('leads')
export class Lead {
  @PrimaryColumn({
    type: 'bigint',
    transformer: bigintTransformer,
  })
  @Generated('increment')
  id: number;

  @Index()
  @Column({ type: 'varchar', length: 20 })
  phone: string;

  @Column({ type: 'varchar', length: 200 })
  course: string;

  @Column({ name: 'source_page', type: 'varchar', length: 255 })
  sourcePage: string;

  @Column({ name: 'source_title', type: 'varchar', length: 255, nullable: true })
  sourceTitle: string | null;

  @Column({ name: 'source_type', type: 'varchar', length: 20, nullable: true })
  sourceType: string | null;

  @Column({ name: 'search_keyword', type: 'varchar', length: 100, nullable: true })
  searchKeyword: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  referrer: string | null;

  @Index()
  @Column({ name: 'submitted_at', type: 'datetime' })
  submittedAt: Date;

  @Index()
  @Column({ type: 'varchar', length: 20, default: '待跟进' })
  status: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}
