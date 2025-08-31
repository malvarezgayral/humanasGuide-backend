import { IsString, IsNotEmpty, IsNumber, IsEnum, IsOptional, IsDateString } from 'class-validator';
import { FileType } from '../enums/documentfile.enum.type';
import { FileMonth } from '../enums/documentfile.enum.month';

export class CreateFileDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  url: string;

  @IsNumber()
  @IsNotEmpty()
  subjectId: number;

  @IsEnum(FileType)
  @IsNotEmpty()
  type: FileType;

  @IsOptional()
  @IsDateString()
  uploadDate?: Date;

  @IsOptional()
  @IsEnum(FileMonth)
  month?: FileMonth;
}
