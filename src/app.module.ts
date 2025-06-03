import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MajorModule } from './major/major.module';

@Module({
  imports: [MajorModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
