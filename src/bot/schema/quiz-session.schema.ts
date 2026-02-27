import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from './bot.schema';

export type QuizSessionDocument = QuizSession & Document;

@Schema()
export class QuizSession {
  @Prop({ type: Types.ObjectId, ref: User.name })
  user: User;

  @Prop({ default: 0 })
  questionCount: number;

  @Prop({ default: 0 })
  correctCount: number;

  @Prop()
  currentAnswer: number;

  @Prop({ default: true })
  isActive: boolean;
}

export const QuizSessionSchema = SchemaFactory.createForClass(QuizSession);