import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;
type Role = 'admin' | 'user';

@Schema({ timestamps: true }) // => createdAt/updatedAt
export class User {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email!: string;

  @Prop({ required: true })
  passwordHash!: string;

  @Prop({ default: 'user' })
  role!: Role;


  @Prop() resetTokenHash?: string;
  @Prop() resetTokenExpires?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}
export const UserSchema = SchemaFactory.createForClass(User);
