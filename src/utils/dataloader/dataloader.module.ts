/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentFile  } from '../../documentfile/entities/documentfile.entity';
import { Major } from '../../major/entities/major.entity';
import { Subject } from '../../subject/entities/subject.entity';
import { DataLoaderHelper } from '../DataLoaderHelper';

@Module({
  imports: [TypeOrmModule.forFeature([DocumentFile, Major, Subject])],
  providers: [DataLoaderHelper],
  exports: [DataLoaderHelper],
})
export class DataLoaderModule {}
