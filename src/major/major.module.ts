/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { MajorController } from './major.controller';
import { MajorService } from './major.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Major } from './entities/major.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Major])], // Ensure you import the Major entity
  controllers: [MajorController],
  providers: [MajorService],
})
export class MajorModule {}
