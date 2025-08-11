// src/api/api.module.ts
import { Module } from '@nestjs/common';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ColaboradoresModule } from './colaboradores/colaboradores.module';
import { CidModule } from './cid/cid.module';
import { AtestadosModule } from './atestados/atestados.module';


@Module({
  imports: [
    UsersModule,
    AuthModule,
    ColaboradoresModule,
    CidModule,
    AtestadosModule,
  ],
})
export class ApiModule {}
