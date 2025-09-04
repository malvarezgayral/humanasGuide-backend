/* eslint-disable prettier/prettier */
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { FileType } from '../enums/documentfile.enum.type';
import { FileMonth } from '../enums/documentfile.enum.month';

@Entity()
export class DocumentFile {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  url: string;

  @Column()
  subjectId: number;

  @Column({ nullable: false, type: 'enum', enum: FileType })
  type: FileType;

  @Column({ type: 'date', nullable: true })
  uploadDate: Date;

  @Column({ type: 'varchar', nullable: true })
  year: string;

  @Column({ type: 'enum', enum: FileMonth, nullable: true })
  month: FileMonth;
}
