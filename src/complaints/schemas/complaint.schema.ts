import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from '../../users/schemas/user.schema';

export type ComplaintDocument = Complaint & Document;

export enum ComplaintStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  REJECTED = 'REJECTED',
}

// Sub-schema for AI data (to keep the main schema clean)
class AiAnalysis {
  @Prop()
  department: string; // e.g., "PWD"

  @Prop()
  sub_department: string; // e.g., "Road Maintenance"

  @Prop()
  priority: string; // "Critical", "High", "Low"

  @Prop()
  sentiment_score: number;
}

@Schema({ timestamps: true })
export class Complaint {
  // Link to the User who created it (Foreign Key equivalent)
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  citizen_id: User;

  @Prop({ required: true })
  raw_text: string; // The actual complaint: "Road broken in Rishikesh..."

  // This object is filled by the AI Service
  @Prop({ type: AiAnalysis })
  ai_classification: AiAnalysis;

  @Prop({ enum: ComplaintStatus, default: ComplaintStatus.PENDING })
  status: ComplaintStatus;

  @Prop()
  location_district: string; // Copied from User Profile for easier querying

  @Prop()
  resolution_remarks: string; // Filled by the officer upon closing
}

export const ComplaintSchema = SchemaFactory.createForClass(Complaint);
