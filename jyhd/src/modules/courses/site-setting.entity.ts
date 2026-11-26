import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

/** 单行配置，固定 id = 1 */
@Entity('site_settings')
export class SiteSetting {
  @PrimaryColumn({ type: 'bigint' })
  id: number;

  /** 1：添加课程必须选择机构；0：可不关联机构 */
  @Column({ name: 'require_school', type: 'tinyint', default: 0 })
  requireSchool: number;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}
