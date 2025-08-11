// src/api/atestados/atestados.controller.ts
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  getSchemaPath,
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';
import {
  IsDate,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

import { JwtAuthGuard } from '../auth/jwt.guard';
import { AtestadosService } from './atestados.service';

/* ==============================
   DTOs – Entrada / Saída
   ============================== */

// Embutido do CID
export class CidDto {
  @ApiProperty({ example: 'CA23.3', description: 'Código do CID' })
  @IsString({ message: 'Código do CID é obrigatório' })
  @IsNotEmpty({ message: 'Código do CID é obrigatório' })
  code!: string;

  @ApiProperty({ example: 'Asma não especificada', description: 'Título/descrição do CID' })
  @IsString({ message: 'Título do CID é obrigatório' })
  @IsNotEmpty({ message: 'Título do CID é obrigatório' })
  title!: string;

  @ApiPropertyOptional({ example: 'http://id.who.int/icd/release/11/2024-01/mms/2138913203' })
  @IsOptional() @IsString()
  id?: string;
}

// Criação do atestado
export class CreateAtestadoDto {
  @ApiProperty({
    example: '679fd7af7a1c5c3e6f4e2043',
    description: 'ID do colaborador',
  })
  @IsMongoId({ message: 'colaboradorId inválido' })
  colaboradorId!: string;

  @ApiProperty({
    example: '2025-08-11T13:20:00.000Z',
    description: 'Data/hora do atestado (ISO 8601)',
    type: String,
    format: 'date-time',
  })
  @IsDate({ message: 'dataHora deve ser uma data/hora válida' })
  @Type(() => Date)
  dataHora!: Date;

  @ApiProperty({ example: 7, minimum: 1, maximum: 365, description: 'Dias de afastamento' })
  @IsInt({ message: 'diasAfastamento deve ser inteiro' })
  @Min(1, { message: 'diasAfastamento mínimo é 1' })
  @Max(365, { message: 'diasAfastamento máximo é 365' })
  @Type(() => Number)
  diasAfastamento!: number;

  @ApiProperty({ type: CidDto })
  @ValidateNested() @Type(() => CidDto)
  cid!: CidDto;

  @ApiPropertyOptional({ example: 'Observações complementares' })
  @IsOptional() @IsString()
  observacoes?: string;
}

// Item de listagem/detalhe (resposta)
export class AtestadoItemDto {
  @ApiProperty({ example: '679fdb0b6d7d8c1b2a3e4f55' }) _id!: string;
  @ApiProperty({ example: '679fd7af7a1c5c3e6f4e2043' }) colaboradorId!: string;
  @ApiProperty({ type: CidDto }) cid!: CidDto;
  @ApiProperty({ example: '2025-08-11T13:20:00.000Z' }) dataHora!: string;
  @ApiProperty({ example: 7 }) diasAfastamento!: number;
  @ApiPropertyOptional({ example: 'Observações complementares' }) observacoes?: string;
  @ApiProperty({ example: '2025-08-11T14:35:40.286Z' }) createdAt!: string;
  @ApiProperty({ example: '2025-08-11T14:35:40.286Z' }) updatedAt!: string;
}

// Consulta (querystring) para listagem
export class ListAtestadosQueryDto {
  @ApiPropertyOptional({
    example: '679fd7af7a1c5c3e6f4e2043',
    description: 'Filtrar por colaborador',
  })
  @IsOptional() @IsMongoId({ message: 'colaboradorId inválido' })
  colaboradorId?: string;

  @ApiPropertyOptional({ example: '2025-08-01', description: 'Filtro inicial (YYYY-MM-DD ou ISO)' })
  @IsOptional() @IsString()
  inicio?: string;

  @ApiPropertyOptional({ example: '2025-08-31', description: 'Filtro final (YYYY-MM-DD ou ISO)' })
  @IsOptional() @IsString()
  fim?: string;

  @ApiPropertyOptional({ example: 'CA23', description: 'Filtro por código CID (prefixo)' })
  @IsOptional() @IsString()
  cidCode?: string;

  // ✅ como o service espera string, mantemos string aqui
  @ApiPropertyOptional({ example: '1' }) @IsOptional() @IsString() page?: string;
  @ApiPropertyOptional({ example: '20' }) @IsOptional() @IsString() limit?: string;

  @ApiPropertyOptional({ example: 'desc', enum: ['asc', 'desc'] })
  @IsOptional() @IsString()
  order?: 'asc'|'desc';
}

// Helper de paginação (schema para Swagger)
class PaginatedAtestados {
  @ApiProperty({ type: [AtestadoItemDto] }) items!: AtestadoItemDto[];
  @ApiProperty({ example: 1 }) page!: number;
  @ApiProperty({ example: 20 }) limit!: number;
  @ApiProperty({ example: 42 }) total!: number;
}

/* ==============================
   Controller
   ============================== */

@ApiTags('atestados')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiExtraModels(AtestadoItemDto, PaginatedAtestados)
@Controller('atestados')
export class AtestadosController {
  constructor(private readonly svc: AtestadosService) {}

  @ApiOperation({ summary: 'Criar atestado' })
  @ApiCreatedResponse({ description: 'Atestado criado', type: AtestadoItemDto })
  @ApiBadRequestResponse({ description: 'Validação falhou' })
  @Post()
  create(@Body() dto: CreateAtestadoDto) {
    return this.svc.create(dto);
  }

  @ApiOperation({ summary: 'Listar atestados (filtros e paginação)' })
  @ApiQuery({ name: 'colaboradorId', required: false, description: 'ID do colaborador' })
  @ApiQuery({ name: 'inicio', required: false, description: 'Data inicial (YYYY-MM-DD ou ISO)' })
  @ApiQuery({ name: 'fim', required: false, description: 'Data final (YYYY-MM-DD ou ISO)' })
  @ApiQuery({ name: 'cidCode', required: false, description: 'Código CID (prefixo), ex: CA23' })
  @ApiQuery({ name: 'page', required: false, example: '1' })
  @ApiQuery({ name: 'limit', required: false, example: '20' })
  @ApiQuery({ name: 'order', required: false, enum: ['asc', 'desc'], example: 'desc' })
  @ApiOkResponse({
    description: 'Lista paginada de atestados',
    schema: { $ref: getSchemaPath(PaginatedAtestados) },
  })
  @Get()
  list(@Query() query: ListAtestadosQueryDto) {
    return this.svc.list(query);
  }

  @ApiOperation({ summary: 'Detalhar atestado' })
  @ApiParam({ name: 'id', example: '679fdb0b6d7d8c1b2a3e4f55' })
  @ApiOkResponse({ type: AtestadoItemDto })
  @Get(':id')
  get(@Param('id') id: string) {
    return this.svc.findById(id);
  }
}
