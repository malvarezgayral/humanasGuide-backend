/* eslint-disable prettier/prettier */
import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { SubjectService } from './subject.service';
import { Subject } from './entities/subject.entity';
import { ResponseSubjectDto } from './dto/response-subject.dto';

@Controller('subjects')
export class SubjectController {
  constructor(private readonly subjectService: SubjectService) {}

  @Get()
  async findAll(): Promise<Subject[]> {
    const subjects = await this.subjectService.findAll();
    if (!subjects || subjects.length === 0) {
      throw new NotFoundException('No subjects found');
    }
    return subjects;
  }

  @Get('major/:majorId')
  async findSubjectsByMajor(@Param('majorId') majorId: number): Promise<ResponseSubjectDto[]> {
    const subjects = await this.subjectService.findSubjectsByMajor(majorId);
    if (!subjects || subjects.length === 0) {
      throw new NotFoundException('No subjects found');
    }
    return subjects;
  }

  @Get('/years/:subjectId')
  async getAllYearsBySubject(@Param('subjectId') subjectId: number): Promise<number[]> {
    const yearsOfSubject = await this.subjectService.getAllYearsBySubject(subjectId);
    if (!yearsOfSubject || yearsOfSubject.length === 0) {
      throw new NotFoundException(`No years found for subject with id ${subjectId}`);
    }
    return yearsOfSubject;
  }

  @Get('/years') //obtiene todos los años desde 1974 hasta el año actual
  getAllYears(): string[] {
    const years = this.subjectService.getAllYears();
    if (!years || years.length === 0) {
      throw new NotFoundException('No years found');
    }
    return years;
  }
  

  @Get('/names')
  async getAllSubjectsNames(): Promise<string[]> {
    const subjects = await this.subjectService.getAllSubjectsNames();
    if (!subjects || subjects.length === 0) {
      throw new NotFoundException('No subjects found');
    }
    return subjects;
  }

  @Get('name/:subjectName')
  async findOneByName(@Param('subjectName') subjectName: string): Promise<Subject> {
    const subject = await this.subjectService.findOneByName(subjectName);
    if (!subject) {
      throw new NotFoundException(`Subject with name ${subjectName} not found`);
    }
    return subject;
  } 

  @Get(':id')
  async getSbujectNameById(@Param('id') id: string): Promise<string> {
    const subject = await this.subjectService.findOne(+id);
    if (!subject) {
      throw new NotFoundException(`Subject with id ${id} not found`);
    }
    return subject.name; // Assuming Subject has a 'name' property
  }

  /* @Patch(':id')
  update(@Param('id') id: string, @Body() updateSubjectDto: UpdateSubjectDto) {
    return this.subjectService.update(+id, updateSubjectDto);
  } */
}
