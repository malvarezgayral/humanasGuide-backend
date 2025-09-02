/* eslint-disable prettier/prettier */
import { google, drive_v3 } from 'googleapis';
import { promises as fs } from 'fs';
import { join } from 'path';

export class GoogleDriveManager {
  static async createDriveClient(): Promise<drive_v3.Drive> {
    const fallbackPath = join(process.cwd(), 'guiahumanascreds.json');

    // Leer y parsear el JSON directamente
    const content = await fs.readFile(fallbackPath, 'utf8');
    const credentialsObj = JSON.parse(content);

    if (!credentialsObj || credentialsObj.type !== 'service_account') {
      throw new Error(
        'GoogleDriveManager: credentials must be a Service Account JSON (type="service_account").',
      );
    }

    const auth = new google.auth.GoogleAuth({
      credentials: credentialsObj,
      scopes: ['https://www.googleapis.com/auth/drive'],
    });

    return google.drive({ version: 'v3', auth });
  }
}



