import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema()
export class User extends Document {
  @Prop({ required: true, unique: true })
  telegramId: number;

  @Prop()
  username: string;
}

export const UserSchema = SchemaFactory.createForClass(User);