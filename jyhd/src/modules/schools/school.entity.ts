import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Generated,
  Index,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { bigintTransformer } from '../../common/transformers/bigint.transformer';

@Entity('schools')
export class School {
  @PrimaryColumn({
    type: 'bigint',
    transformer: bigintTransformer,
  })
  @Generated('increment')
  id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 512, nullable: true })
  logo: string | null;

  @Index()
  @Column({ type: 'varchar', length: 50, nullable: true })
  category: string | null;

  @Index()
  @Column({ type: 'varchar', length: 50, nullable: true })
  region: string | null;

  @Column({ type: 'tinyint', default: 0 })
  verified: number;

  @Column({ name: 'course_count', type: 'int', default: 0 })
  courseCount: number;

  @Column({ name: 'main_tags', type: 'varchar', length: 255, nullable: true })
  mainTags: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  /** 详情页长简介（可含 HTML） */
  @Column({ type: 'text', nullable: true })
  intro: string | null;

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

  /** 资质名称列表，如 ["营业执照","办学许可证"] */
  @Column({ type: 'json', nullable: true })
  certs: string[] | null;

  @Column({ name: 'contact_name', type: 'varchar', length: 50, nullable: true })
  contactName: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  address: string | null;

  @Column({ name: 'business_hours', type: 'varchar', length: 100, nullable: true })
  businessHours: string | null;

  @Column({ name: 'founded_year', type: 'int', nullable: true })
  foundedYear: number | null;

  @Column({ name: 'student_count', type: 'int', default: 0 })
  studentCount: number;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;

  @Index()
  @DeleteDateColumn({ name: 'deleted_at', type: 'datetime', nullable: true })
  deletedAt: Date | null;
}
