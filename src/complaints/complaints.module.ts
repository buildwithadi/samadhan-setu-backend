import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ComplaintsService } from './complaints.service';
import { ComplaintsController } from './complaints.controller';
import { Complaint, ComplaintSchema } from './schemas/complaint.schema';
import { AiModule } from '../ai/ai.module'; // <--- IMPORT THE AI MODULE

@Module({
  imports: [
    // 1. Register the Schema
    MongooseModule.forFeature([
      { name: Complaint.name, schema: ComplaintSchema },
    ]),
    // 2. Import the AI Module so this module can use 'AiService'
    AiModule,
  ],
  controllers: [ComplaintsController],
  providers: [ComplaintsService],
})
export class ComplaintsModule {}
