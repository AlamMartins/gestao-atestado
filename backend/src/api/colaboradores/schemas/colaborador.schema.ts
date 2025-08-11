import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { cpf as cpfValidator } from 'cpf-cnpj-validator';

@Schema({ timestamps: true })
export class Colaborador extends Document {
  @Prop({ required: true, trim: true })
  nome: string;

  @Prop({
    required: true,
    unique: true,
    index: true,
    set: (v: string | undefined | null) => (typeof v === 'string' ? v.replace(/\D/g, '') : v),
    validate: { validator: (v: string) => cpfValidator.isValid(v), message: 'CPF inválido' },
  })
  cpf: string;

  @Prop({ type: Date, required: true })
  dataNascimento: Date;

  @Prop({ required: true, trim: true })
  cargo: string;

  @Prop({ default: true })
  ativo: boolean;
}
export const ColaboradorSchema = SchemaFactory.createForClass(Colaborador);
