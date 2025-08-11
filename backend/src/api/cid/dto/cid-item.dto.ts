import { ApiProperty } from '@nestjs/swagger';
export class CidItemDto {
  @ApiProperty({ example: 'CA23.3' }) code!: string;
  @ApiProperty({ example: 'Asma não especificada' }) title!: string;
  @ApiProperty({ example: 'http://id.who.int/icd/release/11/2024-01/mms/2138913203' }) id!: string;
}
