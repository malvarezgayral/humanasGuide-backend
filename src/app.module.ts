/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MajorModule } from './major/major.module';
import { SubjectModule } from './subject/subject.module';
import { DocumentFileModule } from './documentfile/documentfile.module';
import { AiModule } from './ai/ai.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Subject } from './subject/entities/subject.entity';
import { Major } from './major/entities/major.entity';
import { DocumentFile } from './documentfile/entities/documentfile.entity';
import { DataLoaderModule } from './utils/dataloader/dataloader.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3307,
      username: 'root',
      password: '',
      database: 'guiahumanas',
      entities: [Subject, Major, DocumentFile],
      synchronize: true,
    }),
    DataLoaderModule,
    MajorModule,
    SubjectModule,
    DocumentFileModule,
    AiModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
