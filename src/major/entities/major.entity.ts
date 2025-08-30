/* eslint-disable prettier/prettier */
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm'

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

    subjects: any;
}
