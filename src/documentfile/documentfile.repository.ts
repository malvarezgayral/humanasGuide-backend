/* eslint-disable prettier/prettier */
import { DataSource, Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { DocumentFile } from './entities/documentfile.entity';
import { FileTableDto } from './dto/get-fileTable.dto';

@Injectable()
export class FileRepository extends Repository<File> {
  constructor(private dataSource: DataSource) {
    super(DocumentFile, dataSource.createEntityManager());
  }

  async getAllFilesForTable(): Promise<FileTableDto[]> {
    return this.createQueryBuilder('f')
      .innerJoin('subject', 's', 'f.subjectId = s.id')
      .select([
        'f.id AS id',
        's.id AS subjectId',
        'f.name AS fileName',
        's.name AS subjectName',
        's.quarter AS quarter',
        'f.type AS type',
        'f.uploadDate AS uploadDate',
        'f.url AS url',
        'f.month AS month',
      ])
      .getRawMany<FileTableDto>();
  }
}
