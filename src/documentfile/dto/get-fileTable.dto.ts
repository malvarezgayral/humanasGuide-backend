/* eslint-disable prettier/prettier */
import { Major } from "src/major/entities/major.entity";
import { FileMonth } from "../enums/documentfile.enum.month";

export class FileTableDto {
    // This DTO is used to retrieve a file table, which may include various properties
    // depending on the requirements of the application.
    // Currently, it does not have any specific properties defined.
    // You can add properties as needed in the future.
    // Example properties could include:
    id?: number; // Optional ID for the file
    name?: string; // Optional name of the file
    url?: string; // Optional URL of the file
    subjectId?: number; // Optional ID of the subject associated with the file
    type?: string; // Optional type of the file (e.g., PDF, DOCX)
    uploadDate?: Date; // Optional date when the file was uploaded
    month?: FileMonth; // Optional month associated with the file
    subjectName?: string; // Optional name of the subject associated with the file
    quarter?: string; // Optional quarter associated with the subject
    majors?: Major[]; // Optional array of majors associated with the subject

}