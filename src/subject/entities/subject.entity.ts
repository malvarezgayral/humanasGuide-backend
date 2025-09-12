/* eslint-disable prettier/prettier */
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Major } from '../../major/entities/major.entity';

@Entity()
export class Subject {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: false })
  name: string;

  @Column({ nullable: false })
  year: string;

  @Column({ nullable: false })
  quarter: number;

  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  @ManyToMany(() => Major, (major) => major.subjects, {
    cascade: true, // Opcional: si quieres persistir majors automáticamente
  })
  @JoinTable({
    name: 'subject_major',
    joinColumn: {
      name: 'subject_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'major_id',
      referencedColumnName: 'id',
    },
  })
  majors: Major[];
}
