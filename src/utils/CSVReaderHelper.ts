/* eslint-disable prettier/prettier */
import * as fs from 'fs';
import * as readline from 'readline';

export class CSVReaderHelper {
  static async readCSV(filePath: string): Promise<string[][]> {
    const records: string[][] = [];

    try {
      const fileStream = fs.createReadStream(filePath);
      const rl = readline.createInterface({
        input: fileStream,
        crlfDelay: Infinity
      });

      for await (const line of rl) {
        const values = line.split(',');
        records.push(values);
      }
    } catch (error) {
      console.error('Error reading CSV file:', error);
    }

    return records;
  }
}
