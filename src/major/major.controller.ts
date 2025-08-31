/* eslint-disable prettier/prettier */
import { Controller, Get, NotFoundException, /* NotFoundException */ Param } from '@nestjs/common';
import { MajorService } from './major.service';
import { Major } from './entities/major.entity';

@Controller('majors')
export class MajorController {
    constructor(private readonly majorService: MajorService) {} // Replace 'any' with the actual service type if available

    @Get()
    async findAll(): Promise<Major[]> { // Replace 'any' with the actual return type if available
        const majors = await this.majorService.findAll(); // Assuming findAll returns a Promise
        if (!majors || majors.length === 0) {
            throw new NotFoundException('No majors found');
        }
        return majors; // Return the list of majors
    }

    @Get('name/:name')
    async findOne(@Param('name') name: string): Promise<Major> {
        const major = await this.majorService.findOne(name);
        if (!major) {
            throw new NotFoundException(`Major with name ${name} not found`);
        }
        return major; // Assuming Major has a 'name' property
    }

    @Get('/names')
    async getMajorsNames(): Promise<string[]> {
        const majors = await this.majorService.findAll();
        if (!majors || majors.length === 0) {
            throw new NotFoundException('No majors found');
        }
        return majors.map(major => major.name); // Assuming Major has a 'name' property
    }
}
