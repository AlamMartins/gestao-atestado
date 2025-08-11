import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsMongoId, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

class CidEmbedDto {
  @ApiProperty({ example: 'CA23.3' }) @IsString() code!: string;
  @ApiProperty({ example: 'Asma não especificada' }) @IsString() title!: string;
}

export class CreateAtestadoDto {
  @ApiProperty({ example: '679fd7af7a1c5c3e6f4e2043', description: 'ID do colaborador' })
  @IsMongoId() colaborador!: string;

  @ApiProperty({ example: '2025-08-11T13:20:00.000Z' })
  @IsDateString() dataHora!: string;

  @ApiProperty({ example: 7, minimum: 1, maximum: 365 })
  @IsNumber() @Min(1) @Max(365) diasAfastamento!: number;

  @ApiProperty({ type: CidEmbedDto })
  cid!: CidEmbedDto;

  @ApiProperty({ example: 'Observações...', required: false })
  @IsOptional() @IsString() observacoes?: string;
}
