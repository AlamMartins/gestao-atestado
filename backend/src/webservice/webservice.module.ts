// src/webservice/webservice.module.ts
import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { OmsService } from './oms/oms.service';

@Module({
  imports: [
    HttpModule.register({
      timeout: 10_000,
      maxRedirects: 0,
    }),
  ],
  providers: [OmsService],
  exports: [OmsService, HttpModule],
})
export class WebserviceModule {}
