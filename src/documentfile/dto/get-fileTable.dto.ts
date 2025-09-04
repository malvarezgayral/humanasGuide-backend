/* eslint-disable prettier/prettier */
import { Major } from "src/major/entities/major.entity";
import { FileMonth } from "../enums/documentfile.enum.month";
import { FileType } from "../enums/documentfile.enum.type";

export class FileTableDto {
    id: number;
    name: string;
    url: string;
    subjectId: number;
    subject: string; // Subject name for frontend display
    type: FileType;
    uploadDate?: Date;
    year: string;
    month: FileMonth;
    quarter: number;
    majors: Major[];
}