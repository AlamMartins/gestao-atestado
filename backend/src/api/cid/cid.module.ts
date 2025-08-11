import { Module } from '@nestjs/common';
import { WebserviceModule } from '../../webservice/webservice.module';
import { CidController } from './cid.controller';

@Module({
  imports: [WebserviceModule],
  controllers: [CidController],
})
export class CidModule {}
