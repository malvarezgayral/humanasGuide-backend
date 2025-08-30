/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { DocumentFileService } from './documentfile.service';
import { DocumentFileController } from './documentfile.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentFile } from './entities/documentfile.entity';
import { Subject } from 'src/subject/entities/subject.entity';

@Module({
  imports: [TypeOrmModule.forFeature([DocumentFile, Subject])],
  controllers: [DocumentFileController],
  providers: [DocumentFileService],
})
export class DocumentFileModule {}
