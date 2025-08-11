import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsDateString, IsString } from 'class-validator';
// use seu decorator IsCPF se tiver
export class CreateColaboradorDto {
  @ApiProperty({ example: 'Maria da Silva' }) @IsString() nome!: string;
  @ApiProperty({ example: '123.456.789-09' }) @IsString() cpf!: string; // @IsCPF({ message: 'CPF inválido' })
  @ApiProperty({ example: '1990-05-21', description: 'AAAA-MM-DD' }) @IsDateString() dataNascimento!: string;
  @ApiProperty({ example: 'Analista' }) @IsString() cargo!: string;
  @ApiProperty({ example: true }) @IsBoolean() ativo!: boolean;
}
