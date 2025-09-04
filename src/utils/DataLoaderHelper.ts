/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CSVReaderHelper } from './CSVReaderHelper';
import { Major } from '../major/entities/major.entity';
import { Subject } from '../subject/entities/subject.entity';
import { DocumentFile } from '../documentfile/entities/documentfile.entity';
import { FileType } from '../documentfile/enums/documentfile.enum.type';
import { FileMonth } from '../documentfile/enums/documentfile.enum.month';

@Injectable()
export class DataLoaderHelper {
  constructor(
    @InjectRepository(DocumentFile)
    private fileRepository: Repository<DocumentFile>,

    @InjectRepository(Major)
    private majorRepository: Repository<Major>,

    @InjectRepository(Subject)
    private subjectRepository: Repository<Subject>,
  ) {}

  async areTablesEmpty(): Promise<boolean> {
    const majorsCount = await this.majorRepository.count();
    const subjectsCount = await this.subjectRepository.count();
    const filesCount = await this.fileRepository.count();
    return majorsCount === 0 && subjectsCount === 0 && filesCount === 0;
  }

  async loadCarreras(): Promise<void> {
    const carreras = await CSVReaderHelper.readCSV('src/utils/carreras.csv');
    console.log('Cargando datos de carreras');
    for (const carrera of carreras.slice(1)) {
      const major = this.majorRepository.create({
        name: carrera[1],
        officialPage: carrera[2],
        anio_inicio: parseInt(carrera[3], 10),
      });
      await this.majorRepository.save(major);
    }
  }

  async loadMaterias(): Promise<void> {
    const catedras = await CSVReaderHelper.readCSV('src/utils/catedras.csv');
    console.log('Cargando datos de materias');

    for (const cat of catedras.slice(1)) {
      const subject = this.subjectRepository.create({
        name: cat[1],
        year: parseInt(cat[2], 10),
        quarter: parseInt(cat[3], 10),
        majors: await this.loadCarrerasMateria(parseInt(cat[0], 10)),
      });
      await this.subjectRepository.save(subject);
    }
  }

  async loadCarrerasMateria(idMateria: number): Promise<Major[]> {
    const materiasCarreras = await CSVReaderHelper.readCSV('src/utils/catedra_carrera.csv');
    const carrerasParaMateria: Major[] = [];

    for (const mc of materiasCarreras.slice(1)) {
      if (parseInt(mc[1], 10) === idMateria) {
        const major = await this.majorRepository.findOne({ where: { id: parseInt(mc[0], 10) } });
        if (major) carrerasParaMateria.push(major);
      }
    }

    return carrerasParaMateria;
  }

  async loadArchivos(): Promise<void> {
    const files = await CSVReaderHelper.readCSV('src/utils/archivos.csv');
    console.log('Cargando datos de archivos');

    for (const arch of files.slice(1)) {
      const documentFile = this.fileRepository.create({
        name: arch[1],
        url: arch[2],
        type: FileType[arch[3] as keyof typeof FileType],
        month: FileMonth[arch[4] as keyof typeof FileMonth],
        uploadDate: new Date(arch[6]),
        year: arch[7],
        subjectId: parseInt(arch[5], 10),
      });

      await this.fileRepository.save(documentFile);
    }
  }
}
