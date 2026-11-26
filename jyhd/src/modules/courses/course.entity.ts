import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Generated,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { bigintTransformer } from '../../common/transformers/bigint.transformer';
import { School } from '../schools/school.entity';

@Entity('courses')
export class Course {
  @PrimaryColumn({
    type: 'bigint',
    transformer: bigintTransformer,
  })
  @Generated('increment')
  id: number;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Index()
  @Column({
    name: 'school_id',
    type: 'bigint',
    nullable: true,
    transformer: bigintTransformer,
  })
  schoolId: number | null;

  @ManyToOne(() => School, { createForeignKeyConstraints: false })
  @JoinColumn({ name: 'school_id' })
  school?: School;

  @Index()
  @Column({ type: 'varchar', length: 50, nullable: true })
  category: string | null;

  @Index()
  @Column({ type: 'varchar', length: 50, nullable: true })
  region: string | null;

  @Index()
  @Column({ type: 'varchar', length: 20, nullable: true })
  mode: string | null;

  @Column({ type: 'int', default: 0 })
  students: number;

  @Index()
  @Column({ type: 'tinyint', default: 1 })
  status: number;

  @Column({ type: 'varchar', length: 512, nullable: true })
  cover: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  badge: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  tags: string | null;

  /** 列表/卡片短描述 */
  @Column({ type: 'varchar', length: 500, nullable: true })
  summary: string | null;

  @Column({ name: 'seo_title', type: 'varchar', length: 60, nullable: true })
  seoTitle: string | null;

  @Column({
    name: 'seo_description',
    type: 'varchar',
    length: 160,
    nullable: true,
  })
  seoDescription: string | null;

  @Column({ name: 'seo_keywords', type: 'varchar', length: 500, nullable: true })
  seoKeywords: string | null;

  /** 封面角标旁截止文案，如「距截止还有 18 天」 */
  @Column({ name: 'deadline_text', type: 'varchar', length: 100, nullable: true })
  deadlineText: string | null;

  /** 卖点标签，如 ["学信网可查","含考前冲刺"] */
  @Column({ type: 'json', nullable: true })
  features: string[] | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'target_audience', type: 'text', nullable: true })
  targetAudience: string | null;

  /** 大纲：[{ title, content }] */
  @Column({ type: 'json', nullable: true })
  syllabus: unknown;

  /** 师资：[{ name, subject, bio }] */
  @Column({ type: 'json', nullable: true })
  teachers: unknown;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;

  @Index()
  @DeleteDateColumn({ name: 'deleted_at', type: 'datetime', nullable: true })
  deletedAt: Date | null;
}
