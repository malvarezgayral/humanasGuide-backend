/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable prettier/prettier */
import { GoneException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subject } from './entities/subject.entity';
import { ResponseSubjectDto } from './dto/response-subject.dto';

@Injectable()
export class SubjectService {

  constructor(
    @InjectRepository(Subject)
    private subjectRepository: Repository<Subject>,
  ) {
    // Constructor logic can be added here if needed
    // For example, initializing a database connection or setting up services
  }

  async findAll() {
    const subjects = await this.subjectRepository.find();
    return subjects;
  }

  async findOne(id: number) {
    const subject = await this.subjectRepository.findOneBy({ id });
    if (!subject) {
      throw new NotFoundException(`Subject with id ${id} not found`);
    }
    return subject;
  }

  async findSubjectsByMajor(majorId: number) {
    // First, get subject ids that belong to the given major (no raw any)
    const subjectIdEntities = await this.subjectRepository
      .createQueryBuilder('subject')
      .leftJoin('subject.majors', 'filterMajor')
      .where('filterMajor.id = :majorId', { majorId })
      .select(['subject.id'])
      .getMany();

    const ids = subjectIdEntities.map((s) => s.id);

    if (ids.length === 0) return [];

    // Then, load those subjects including all their majors
    const subjects = await this.subjectRepository
      .createQueryBuilder('subject')
      .leftJoinAndSelect('subject.majors', 'major')
      .where('subject.id IN (:...ids)', { ids })
      .getMany();

    if (subjects.length > 0) {
      // Map the subjects to ResponseSubjectDto if necessary
      return subjects.map((subject) => {
        const responseSubject = new ResponseSubjectDto();
        responseSubject.id = subject.id;
        responseSubject.name = subject.name;
        responseSubject.year = subject.year;
        responseSubject.quarter = subject.quarter;
        responseSubject.majorIds = subject.majors.map((major) => major.id);
        return responseSubject;
      });
    } else return []; // Return an empty array if no subjects found
  }

  async getAllYearsBySubject(subjectId: number): Promise<string[]> {
    const subject = await this.subjectRepository.findOneBy({ id: subjectId });
    if (!subject) {
      throw new NotFoundException(`Subject with id ${subjectId} not found`);
    }

    const year = subject.year;
    const currentYear = new Date().getFullYear(); // Get the current year

    // Generate a list of years from the subject's year to the current year
    const yearInt = parseInt(year);
    const currentYearInt = parseInt(currentYear.toString());
    const years: string[] = [];
    for (let i = yearInt; i <= currentYearInt; i++) {
      years.push(i.toString());
    }

    return years;
  }

  getAllYears(): string[] {
    //devuelve todos los años desde 1974 hasta el año actual
    const years: string[] = [];
    const currentYear = new Date().getFullYear(); // Get the current year
    for (let i = 1974; i <= currentYear; i++) {
      years.push(i.toString());
    }
    return years;
  }

  async getAllSubjectsNames(): Promise<string[]> {
    const subjects = await this.subjectRepository.find();
    return subjects.map(subject => subject.name);
  }

  async findOneByName(subjectName: string): Promise<Subject | null> {
    const subject = await this.subjectRepository.findOne({
      where: { name: subjectName },
    });
    if (!subject) {
      throw new NotFoundException(`Subject with name ${subjectName} not found`);
    }
    return subject;
  }

  /* async update(id: number, updateSubjectDto: UpdateSubjectDto) {
    const subject = await this.subjectRepository.preload({
      id,
      ...updateSubjectDto,
    });

    if (!subject) {
      throw new NotFoundException(`Subject with id ${id} not found`);
    }

    try {
      await this.subjectRepository.save(subject);
      return subject;
    } catch (error) {
      console.error('Error updating subject:', error);
    }
  } */
/* 
  async remove(id: number) {
    const subject = await this.subjectRepository.findOneBy({ id });
    if (!subject) {
      throw new NotFoundException(`Subject with id ${id} not found`);
    }

    try {
      await this.subjectRepository.remove(subject);
      return { message: `Subject with id ${id} removed successfully` };
    } catch (error) {
      console.error('Error removing subject:', error);
      throw new GoneException(`Subject with id ${id} could not be removed`);
    }
  } */
}
