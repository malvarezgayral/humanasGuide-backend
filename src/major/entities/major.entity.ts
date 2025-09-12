/* eslint-disable prettier/prettier */
import { Column, Entity, PrimaryGeneratedColumn, ManyToMany } from 'typeorm'
import { Subject } from '../../subject/entities/subject.entity'

@Entity()
export class Major {

    @PrimaryGeneratedColumn()
    id: number;
    
    @Column('varchar', {
        unique: true,
    })
    name: string;

    @Column('varchar', {
        nullable: true,
    })
    officialPage: string;

    @Column('int', {
        unique: true,
    })
    anio_inicio: number;

    @ManyToMany(() => Subject, (subject) => subject.majors)
    subjects: Subject[];
}
