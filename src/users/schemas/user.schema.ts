import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

// Define Roles Enum for strict typing
export enum UserRole {
  CITIZEN = 'CITIZEN',
  ADMIN_CM = 'ADMIN_CM',
  HEAD_DEPT = 'HEAD_DEPT', // PWD Head, Water Head
  HEAD_SUB = 'HEAD_SUB', // Road Officer, Pipeline Officer
}

@Schema({ timestamps: true }) // Automatically adds createdAt and updatedAt
export class User {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  passwordHash: string; // Store hashed passwords, never plain text!

  @Prop({ required: true, enum: UserRole, default: UserRole.CITIZEN })
  role: UserRole;

  // Jurisdiction: Only for Officials (e.g., "PWD" or "Jal Sansthan")
  @Prop()
  department?: string;

  // Location Data: Important for filtering complaints
  @Prop()
  district: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
