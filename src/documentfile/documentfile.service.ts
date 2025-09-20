/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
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
import { Readable } from 'node:stream';
import type { Express } from 'express';
import { GoogleDriveManager } from './google-drive.manager';

@Injectable()
export class DocumentFileService { 
  private driveClient: drive_v3.Drive;
  private folderDriveId: string;
  
  constructor(
    @InjectRepository(DocumentFile)
    private fileRepository: Repository<DocumentFile>,
    @InjectRepository(Subject)
    private subjectRepository: Repository<Subject>,
  ) {
    // Constructor logic can be added here if needed
    // For example, initializing a database connection or setting up services
    //const useDrive = process.env.USE_DRIVE === 'true';
    //if (useDrive) {
      this.initDriveClient();
      this.folderDriveId = process.env.GOOGLE_DRIVE_FOLDER_ID ?? '0AHZRukbK2GnZUk9PVA';
      Logger.log('drive client initialized')
    //}
  }

  /** Initialize Google Drive client via centralized manager **/
  private initDriveClient() {
    GoogleDriveManager.createDriveClient()
      .then((drive) => {
        this.driveClient = drive;
        Logger.log('drive client initialized by manager');
      })
      .catch((e) => {
        Logger.error('Failed to initialize Google Drive client', e as Error);
      });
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
          fileDto.year = file.year;
          fileDto.month = file.month;
          fileDto.quarter = subject.quarter;
          fileDto.majors = subject.majors;
          
          fileDtos.push(fileDto);
        }
      }
      
      return fileDtos;
  }

  /** Get all available file months as DTOs **/
  getMonthsOfFiles(): string[] {
    return Object.keys(FileMonth).map((month) => month);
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
    try {
      const bufferStream = new Readable();
      bufferStream.push(file.buffer);
      bufferStream.push(null);

      const response = await drive.files.create({
        requestBody: {
          name: file.originalname,
          parents: [this.folderDriveId],
        },
        media: {
          mimeType: file.mimetype,
          body: bufferStream,
        },
        fields: 'id, webViewLink, webContentLink',
        supportsAllDrives: true,
      });
      Logger.log('response drive file creation: ', response)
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
        supportsAllDrives: true,
      });

      return response.data;
    } catch (err) {
      Logger.error('Drive upload failed', err as Error);
      throw new InternalServerErrorException('Failed to upload file to Google Drive');
    }
  }

  /** Generate custom file name **/
  private async generateFileName(
    catedraId: string,
    tipo: FileType,
    anio: string,
    llamado: FileMonth,
  ): Promise<string> {
    const subject = await this.subjectRepository.findOne({
      where: { id: +catedraId },
    });
    if (!subject) {
      throw new BadRequestException(`Subject ${catedraId} not found`);
    }
    return `${subject.name}_${tipo}_${anio}${llamado ? '_' + llamado : ''}`.trim();
  }

  /** Save a file: upload to Drive and persist in DB **/
  async saveFile(
    file: Express.Multer.File,
    catedraId: string,
    tipo: FileType,
    anio: string,
    llamado: FileMonth,
  ): Promise<DocumentFile> {
    let webViewLink = '';
    if (this.driveClient) {
      const driveFile = await this.createDriveFile(file, this.driveClient);
      webViewLink = driveFile.webViewLink ?? '';
    }
    Logger.log('web link: ', webViewLink)
    const newFile = new DocumentFile();
    newFile.name = await this.generateFileName(catedraId, tipo, anio, llamado);
    newFile.url = webViewLink;
    newFile.subjectId = +catedraId;
    newFile.type = tipo;
    newFile.year = anio;
    newFile.uploadDate = new Date();
    newFile.month = llamado;

    return this.fileRepository.save(newFile);
  }
}
