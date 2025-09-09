/* eslint-disable prettier/prettier */
import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import axios from 'axios';
import { GetAphorismDto } from './dto/get-aphorism.dto';
import { fallbackAphorisms } from './helpers/aphrorisms';

@Injectable()
export class AiService {
  private readonly microserviceUrl =
    process.env.MICROSERVICE_URL || 'http://localhost:8000';

  async getAphorism(): Promise<GetAphorismDto> {
    try {
    // Call to microservice for aphorism generation
    const response = await axios.get<GetAphorismDto>(
      `${this.microserviceUrl}/getAphorism`,
    );

    if (!response.data) {
      throw new HttpException('No aphorism found', HttpStatus.NOT_FOUND);
    }

    return {
      author: response.data.author,
      aphorism: response.data.aphorism,
    };
  }
  catch (error: unknown) {
    console.error('Error getting aphorism:', error);
    // Fallback aphorisms if microservice is unavailable
    const randomAphorism =
      fallbackAphorisms[Math.floor(Math.random() * fallbackAphorisms.length)];

    return randomAphorism;
  }
  }
}
