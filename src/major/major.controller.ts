import { Controller, Get, NotFoundException, Param } from '@nestjs/common';

@Controller('major')
export class MajorController {

    @Get()
    findAll(): string {
        return 'This action returns all majors';
    }

    @Get(':id')
    findOne(@Param('id') id): string {
        return 'This action returns a major by id';
    }
}
