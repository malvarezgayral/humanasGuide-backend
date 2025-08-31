/* eslint-disable prettier/prettier */
import { Controller, Get } from '@nestjs/common';
import { AiService } from './ai.service';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Get('/getAphorism')
  async getAphorism() {
    return await this.aiService.getAphorism();
  }
}
