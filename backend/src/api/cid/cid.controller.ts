// src/api/cid/cid.controller.ts
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
  ApiProperty,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { OmsService } from '../../webservice/oms/oms.service';

/** Item retornado pela busca de CID */
export class CidItemDto {
  @ApiProperty({ example: 'CA23.3', description: 'Código do CID' })
  code!: string;

  @ApiProperty({ example: 'Asma não especificada', description: 'Título/descrição do CID' })
  title!: string;

  @ApiProperty({
    example: 'http://id.who.int/icd/release/11/2024-01/mms/2138913203',
    description: 'URI/ID da entidade na OMS',
  })
  id!: string;
}

@ApiTags('cids')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('cids')
export class CidController {
  constructor(private readonly oms: OmsService) {}

  @ApiOperation({
    summary: 'Buscar CID na OMS (autocomplete)',
    description:
      'Consulta a API oficial da OMS (ICD-11). ' +
      'Retorna até 20 resultados contendo {code, title, id}. ' +
      'Se o termo estiver vazio ou a OMS estiver indisponível, retorna [].',
  })
  @ApiQuery({
    name: 'q',
    required: true,
    description: 'Termo de busca (código ou descrição). Ex.: "asma" ou "CA23"',
    example: 'asma',
  })
  @ApiOkResponse({
    description: 'Lista de CIDs compatíveis',
    type: CidItemDto,
    isArray: true,
  })
  @Get('search')
  async search(@Query('q') q = ''): Promise<CidItemDto[]> {
    const term = q.trim();
    if (!term) return [];
    return this.oms.searchCid(term) as Promise<CidItemDto[]>;
  }
}
