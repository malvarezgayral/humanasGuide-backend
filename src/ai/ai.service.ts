/* eslint-disable prettier/prettier */
import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class AiService {
  private readonly microserviceUrl = process.env.MICROSERVICE_URL || 'http://localhost:8000';

  async getAphorism(): Promise<{ aphorism: string }> {
    try {
      // Call to microservice for aphorism generation
      const response = await axios.get(`${this.microserviceUrl}/generate_aphorism`);
      
      return {
        aphorism: response.data.aphorism || 'No wisdom available at the moment.'
      };
    } catch (error) {
      // Fallback aphorisms if microservice is unavailable
      const fallbackAphorisms = [
        'El conocimiento es poder, pero la sabiduría es saber cómo usarlo.',
        'Cada día es una nueva oportunidad para aprender algo nuevo.',
        'La educación es el arma más poderosa que puedes usar para cambiar el mundo.',
        'No temas a los errores, teme a no intentarlo.',
        'El éxito es la suma de pequeños esfuerzos repetidos día tras día.'
      ];
      
      const randomAphorism = fallbackAphorisms[Math.floor(Math.random() * fallbackAphorisms.length)];
      
      return {
        aphorism: randomAphorism
      };
    }
  }
}
