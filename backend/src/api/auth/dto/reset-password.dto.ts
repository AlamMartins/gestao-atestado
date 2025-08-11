import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @ApiProperty({ example: 'TOKEN_RECEBIDO_NO_EMAIL' })
  @IsString({ message: 'Token inválido' })
  token!: string;

  @ApiProperty({ example: 'novaSenha123', minLength: 6 })
  @IsString({ message: 'Senha é obrigatória' })
  @MinLength(6, { message: 'A nova senha deve ter pelo menos 6 caracteres' })
  password!: string;
}
