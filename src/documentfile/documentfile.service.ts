/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreateFileDto } from './dto/create-file.dto';
import { UpdateFileDto } from './dto/update-file.dto';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { DocumentFile } from './entities/documentfile.entity';
// import { FileRepository } from './documentfile.repository';
import { FileTableDto } from './dto/get-fileTable.dto';
import { Subject } from 'src/subject/entities/subject.entity';
import { Major } from 'src/major/entities/major.entity';
import { FileType } from './enums/documentfile.enum.type';
import { FileMonth } from './enums/documentfile.enum.month';
import { google, drive_v3 } from 'googleapis';
import { createReadStream, createWriteStream, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { v4 as uuidv4 } from 'uuid';
import type { Express } from 'express';

@Injectable()
export class DocumentFileService { 
  private driveClient: drive_v3.Drive;
  
  constructor(
    @InjectRepository(DocumentFile)
    private fileRepository: Repository<DocumentFile>,
    @InjectRepository(Subject)
    private subjectRepository: Repository<Subject>,
  ) {
    // Constructor logic can be added here if needed
    // For example, initializing a database connection or setting up services
    const useDrive = process.env.USE_DRIVE === 'true';
    if (useDrive) {
      this.initDriveClient();
    }
  }

  /** Initialize Google Drive client with proper scopes **/
  private initDriveClient() {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const auth = new google.auth.GoogleAuth({
      scopes: ['https://www.googleapis.com/auth/drive'],
    });
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    this.driveClient = google.drive({ version: 'v3', auth });
  }

  
  /** Get all available file types as strings **/
  getTypesOfFiles(): string[] {
    return Object.keys(FileType);
  }

  async getFilesTable(): Promise<FileTableDto[]> {
      const filesList = await this.fileRepository.find();
      const fileDtos: FileTableDto[] = [];

      for (const file of filesList) {
        // Get subject with majors
        const subject = await this.subjectRepository.findOne({
          where: { id: file.subjectId },
          relations: ['majors']
        });

        if (subject) {
          const fileDto = new FileTableDto();
          fileDto.id = file.id;
          fileDto.name = file.name;
          fileDto.url = file.url;
          fileDto.subjectId = file.subjectId;
          fileDto.subject = subject.name;
          fileDto.type = file.type;
          fileDto.uploadDate = file.uploadDate;
          fileDto.month = file.month;
          fileDto.quarter = subject.quarter;
          fileDto.majors = subject.majors;
          
          fileDtos.push(fileDto);
        }
      }
      
      return fileDtos;
  }

  /** Get all available file months as DTOs **/
  getMonthsOfFiles(): { name: string }[] {
    return Object.keys(FileMonth).map((month) => ({ name: month }));
  }

  create(createFileDto: CreateFileDto) {
    return 'This action adds a new file';
  }

  /** Get all files stored in DB **/
  async findAll(): Promise<DocumentFile[]> {
    return this.fileRepository.find();
  }

  /** Create a file on Google Drive **/
  private async createDriveFile(
    file: Express.Multer.File,
    drive: drive_v3.Drive,
  ): Promise<drive_v3.Schema$File> {
    // Store the file temporarily on disk
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const tempFileName = `${uuidv4()}-${file.originalname}`;
    const tempFilePath = join(process.cwd(), tempFileName);

    await new Promise<void>((resolve, reject) => {
      const writeStream = createWriteStream(tempFilePath);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      writeStream.write(file.buffer);
      writeStream.end();
      writeStream.on('finish', resolve);
      writeStream.on('error', reject);
    });

    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      const response = await drive.files.create({
        requestBody: {
          name: file.originalname,
        },
        media: {
          mimeType: file.mimetype,
          body: createReadStream(tempFilePath),
        },
        fields: 'id, webViewLink',
      });

      // Make the file public
      if (typeof response.data.id !== 'string') {
        throw new Error('Google Drive did not return a valid file ID');
      }
      await drive.permissions.create({
        fileId: response.data.id,
        requestBody: {
          type: 'anyone',
          role: 'reader',
        },
      });

      return response.data;
    } catch (err) {
      throw new InternalServerErrorException(
        'Failed to upload file to Google Drive',
      );
    } finally {
      // Clean up temp file
      try {
        unlinkSync(tempFilePath);
      } catch (e) {
        console.warn(`Failed to clean up temp file: ${tempFilePath}`);
      }
    }
  }

  /** Generate custom file name **/
  private async generateFileName(
    catedraId: string,
    tipo: FileType,
    anio: number,
    llamado: FileMonth,
  ): Promise<string> {
    const subject = await this.subjectRepository.findOne({
      where: { id: +catedraId },
    });
    if (!subject) {
      throw new BadRequestException(`Subject ${catedraId} not found`);
    }
    return `${subject.name}_${tipo}_${anio}_${llamado}`;
  }

  /** Save a file: upload to Drive and persist in DB **/
  async saveFile(
    file: Express.Multer.File,
    catedraId: string,
    tipo: FileType,
    anio: number,
    llamado: FileMonth,
  ): Promise<DocumentFile> {
    let webViewLink = '';
    if (this.driveClient) {
      const driveFile = await this.createDriveFile(file, this.driveClient);
      webViewLink = driveFile.webViewLink ?? '';
    }

    const newFile = new DocumentFile();
    newFile.name = await this.generateFileName(catedraId, tipo, anio, llamado);
    newFile.url = webViewLink;
    newFile.subjectId = +catedraId;
    newFile.type = tipo;
    newFile.uploadDate = new Date();
    newFile.month = llamado;

    return this.fileRepository.save(newFile);
  }
}
