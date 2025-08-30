/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Major } from './entities/major.entity';
import { Repository } from 'typeorm';

@Injectable()
export class MajorService {
  constructor(
    @InjectRepository(Major)
    private majorRepository: Repository<Major>,
  ) {}

  async findAll(): Promise<Major[]> {
    return this.majorRepository.find();
  }

  async findOne(name: string): Promise<Major | null> {
    return await this.majorRepository.findOne({ where: { name } });
  }

  async getMajorsNames(): Promise<string[]> {
    const majors = await this.findAll();
    return majors.map(major => major.name);
  }
}
