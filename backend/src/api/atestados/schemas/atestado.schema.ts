import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Colaborador } from '../../colaboradores/schemas/colaborador.schema';

@Schema({ _id: false })
class CidEmbed {
  @Prop({ required: true, index: true }) 
  code!: string;

  @Prop({ required: true })
  title!: string;

  @Prop()
  id?: string;
}
const CidEmbedSchema = SchemaFactory.createForClass(CidEmbed);

@Schema({ timestamps: true })
export class Atestado extends Document {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Colaborador',
    required: true,
    index: true, 
  })
  colaborador!: Colaborador | MongooseSchema.Types.ObjectId;

  @Prop({ type: Date, required: true })
  dataHora!: Date;

  @Prop({ type: Number, required: true, min: 1, max: 365 })
  diasAfastamento!: number;

  @Prop({ type: CidEmbedSchema, required: true })
  cid!: CidEmbed;

  @Prop({ type: String })
  observacoes?: string;
}

export const AtestadoSchema = SchemaFactory.createForClass(Atestado);

// indexes úteis
AtestadoSchema.index({ dataHora: -1 });  
