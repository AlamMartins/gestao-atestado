import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Atestado, AtestadoSchema } from './schemas/atestado.schema';
import { AtestadosController } from './atestados.controller';
import { AtestadosService } from './atestados.service';
import { Colaborador, ColaboradorSchema } from '../colaboradores/schemas/colaborador.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Atestado.name, schema: AtestadoSchema },
      { name: Colaborador.name, schema: ColaboradorSchema },
    ]),
  ],
  controllers: [AtestadosController],
  providers: [AtestadosService],
})
export class AtestadosModule {}
