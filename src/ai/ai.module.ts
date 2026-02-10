import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AiService } from './ai.service';

@Module({
  imports: [ConfigModule], // Explicitly importing ConfigModule is good practice
  providers: [AiService],
  exports: [AiService],
})
export class AiModule {}
