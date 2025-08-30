/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body } from '@nestjs/common';
import { DocumentFileService } from './documentfile.service';
import { CreateFileDto } from './dto/create-file.dto';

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
}
