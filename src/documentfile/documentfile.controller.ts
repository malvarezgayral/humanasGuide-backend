/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body, UploadedFile, UseInterceptors, BadRequestException, Logger } from '@nestjs/common';
import type { Express } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { DocumentFileService } from './documentfile.service';
import { CreateFileDto } from './dto/create-file.dto';
import { FileType } from './enums/documentfile.enum.type';
import { FileMonth } from './enums/documentfile.enum.month';

@Controller('files')
export class DocumentFileController {
  constructor(private readonly fileService: DocumentFileService) {}

  @Post()
  create(@Body() createFileDto: CreateFileDto) {
    return this.fileService.create(createFileDto);
  }

  @Get()
  async findAll() {
    return this.fileService.findAll();
  }

  @Get('/types')
  getTypesOfFiles() {
    return this.fileService.getTypesOfFiles();
  }

  @Get('/months')
  getMonthsOfFiles() {
    return this.fileService.getMonthsOfFiles();
  }

  @Get('/table')
  async getFilesTable() {
    return await this.fileService.getFilesTable();
  }

  @Post('/save')
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  async saveFile(
    @UploadedFile() file: Express.Multer.File,
    @Body('catedraId') catedraId: string,
    @Body('tipo') tipo: string,
    @Body('anio') anio: string,
    @Body('llamado') llamado: string,
  ) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    // Validate and convert parameters
    const fileType = Object.values(FileType).find(t => t === tipo) as FileType;
    // Defaults for non-FINAL types
    const fileMonth = Object.values(FileMonth).find(m => m === llamado) as FileMonth;
    
    if (!fileType) {
      throw new BadRequestException('Invalid file type');
    }
    
    // If FINAL, both month and year are required
    let year = Number.isFinite(parseInt(anio)) ? parseInt(anio) : new Date().getFullYear();
    if (fileType === FileType.FINAL) {
      if (!Object.values(FileMonth).includes(fileMonth as FileMonth)) {
        throw new BadRequestException('Invalid month');
      }
      if (isNaN(parseInt(anio))) {
        throw new BadRequestException('Invalid year');
      }
      year = parseInt(anio);
    }
    Logger.log('fileType: ', file)
    return await this.fileService.saveFile(file, catedraId, fileType, year, fileMonth as FileMonth);
  }
}
