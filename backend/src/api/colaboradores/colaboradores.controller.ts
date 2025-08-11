// src/api/colaboradores/colaboradores.controller.ts
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiProperty,
  ApiPropertyOptional,
  ApiQuery,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import { IsBoolean, IsDate, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { ColaboradoresService } from './colaboradores.service';
import { JwtAuthGuard } from '../auth/jwt.guard';

/* ==============================
   DTOs – Entrada / Saída
   ============================== */

export class CreateColaboradorDto {
  @ApiProperty({ example: 'Maria da Silva', description: 'Nome completo' })
  @IsString({ message: 'Nome é obrigatório' })
  @IsNotEmpty({ message: 'Nome é obrigatório' })
  nome!: string;

  @ApiProperty({ example: '123.456.789-09', description: 'CPF do colaborador' })
  @IsString({ message: 'CPF é obrigatório' }) // validação detalhada no schema/service
  @IsNotEmpty({ message: 'CPF é obrigatório' })
  cpf!: string;

  @ApiProperty({
    example: '1990-05-21',
    description: 'Data de nascimento (YYYY-MM-DD ou ISO)',
    type: String,
    format: 'date',
  })
  @IsDate({ message: 'dataNascimento deve ser uma data válida' })
  @Type(() => Date)
  dataNascimento!: Date;

  @ApiProperty({ example: 'Analista de Sistemas' })
  @IsString({ message: 'Cargo é obrigatório' })
  @IsNotEmpty({ message: 'Cargo é obrigatório' })
  cargo!: string;

  @ApiPropertyOptional({ example: true, description: 'Status ativo (default: true)' })
  @IsOptional()
  @IsBoolean({ message: 'ativo deve ser booleano' })
  @Type(() => Boolean)
  ativo?: boolean;
}

export class UpdateColaboradorDto {
  @ApiPropertyOptional({ example: 'Maria A. da Silva' })
  @IsOptional() @IsString() nome?: string;

  @ApiPropertyOptional({ example: '123.456.789-09' })
  @IsOptional() @IsString() cpf?: string;

  @ApiPropertyOptional({
    example: '1990-05-21',
    type: String,
    format: 'date',
  })
  @IsOptional()
  @IsDate({ message: 'dataNascimento deve ser uma data válida' })
  @Type(() => Date)
  dataNascimento?: Date;

  @ApiPropertyOptional({ example: 'Coordenadora de Sistemas' })
  @IsOptional() @IsString() cargo?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional() @IsBoolean() @Type(() => Boolean) ativo?: boolean;
}

// Resposta (listagem/detalhe)
export class ColaboradorItemDto {
  @ApiProperty({ example: '679fd7af7a1c5c3e6f4e2043' }) _id!: string;
  @ApiProperty({ example: 'Maria da Silva' }) nome!: string;
  @ApiProperty({ example: '123.456.789-09' }) cpf!: string;
  @ApiProperty({ example: '1990-05-21T00:00:00.000Z' }) dataNascimento!: string;
  @ApiProperty({ example: 'Analista de Sistemas' }) cargo!: string;
  @ApiProperty({ example: true }) ativo!: boolean;
  @ApiProperty({ example: '2025-08-11T14:35:40.286Z' }) createdAt!: string;
  @ApiProperty({ example: '2025-08-11T14:35:40.286Z' }) updatedAt!: string;
}

// Paginação (schema para Swagger)
class PaginatedColaboradores {
  @ApiProperty({ type: [ColaboradorItemDto] }) items!: ColaboradorItemDto[];
  @ApiProperty({ example: 1 }) page!: number;
  @ApiProperty({ example: 20 }) limit!: number;
  @ApiProperty({ example: 42 }) total!: number;
}

class OkDto { @ApiProperty({ example: true }) ok!: boolean; }

/* ==============================
   Controller
   ============================== */

@ApiTags('colaboradores')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiExtraModels(ColaboradorItemDto, PaginatedColaboradores)
@Controller('colaboradores')
export class ColaboradoresController {
  constructor(private readonly svc: ColaboradoresService) {}

  @ApiOperation({ summary: 'Criar colaborador' })
  @ApiCreatedResponse({ description: 'Colaborador criado', type: ColaboradorItemDto })
  @ApiBadRequestResponse({ description: 'Validação falhou' })
  @Post()
  create(@Body() dto: CreateColaboradorDto) {
    return this.svc.create({
      nome: dto.nome,
      cpf: dto.cpf,
      dataNascimento: dto.dataNascimento,
      cargo: dto.cargo,
      ativo: dto.ativo ?? true,
    });
  }

  @ApiOperation({ summary: 'Listar colaboradores (busca e filtros)' })
  @ApiQuery({ name: 'q', required: false, description: 'Nome ou CPF (parcial)' })
  @ApiQuery({ name: 'ativo', required: false, enum: ['true', 'false'], description: 'Filtrar por status' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  @ApiOkResponse({
    description: 'Lista paginada de colaboradores',
    schema: { $ref: getSchemaPath(PaginatedColaboradores) },
  })
  @Get()
  list(@Query() query: any) {
    return this.svc.list(query);
  }

  @ApiOperation({ summary: 'Detalhar colaborador' })
  @ApiParam({ name: 'id', example: '679fd7af7a1c5c3e6f4e2043' })
  @ApiOkResponse({ type: ColaboradorItemDto })
  @ApiNotFoundResponse({ description: 'Colaborador não encontrado' })
  @Get(':id')
  get(@Param('id') id: string) {
    return this.svc.findById(id);
  }

  @ApiOperation({ summary: 'Atualizar colaborador' })
  @ApiParam({ name: 'id', example: '679fd7af7a1c5c3e6f4e2043' })
  @ApiOkResponse({ type: ColaboradorItemDto })
  @ApiBadRequestResponse({ description: 'Validação falhou' })
  @ApiNotFoundResponse({ description: 'Colaborador não encontrado' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateColaboradorDto) {
    return this.svc.update(id, dto);
  }

  @ApiOperation({ summary: 'Inativar colaborador' })
  @ApiParam({ name: 'id', example: '679fd7af7a1c5c3e6f4e2043' })
  @ApiOkResponse({ type: OkDto })
  @ApiNotFoundResponse({ description: 'Colaborador não encontrado' })
  @Delete(':id')
  inativar(@Param('id') id: string) {
    return this.svc.inativar(id);
  }
}
