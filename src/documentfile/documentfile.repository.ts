/* eslint-disable prettier/prettier */
import { DataSource, Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { DocumentFile } from './entities/documentfile.entity';

@Injectable()
export class FileRepository extends Repository<DocumentFile> {
  constructor(private dataSource: DataSource) {
    super(DocumentFile, dataSource.createEntityManager());
  }

  async getAllFilesForTable(): Promise<DocumentFile[]> {
    return this.find({
      relations: []
    });
  }
}
