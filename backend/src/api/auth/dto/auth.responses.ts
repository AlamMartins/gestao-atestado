import { ApiProperty } from '@nestjs/swagger';

export class PublicUserDto {
  @ApiProperty({ example: '679fd2d91f0c2b1aa9f4d6d1' }) _id!: string;
  @ApiProperty({ example: 'joao@empresa.com' }) email!: string;
  @ApiProperty({ example: 'user', enum: ['admin','user'] }) role!: string;
  @ApiProperty({ example: '2025-08-11T14:35:40.286Z' }) createdAt!: string;
}

export class RegisterResponseDto {
  @ApiProperty({ example: true }) ok!: boolean;
  @ApiProperty({ type: PublicUserDto }) user!: PublicUserDto;
}

export class AuthTokenDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6…' }) access_token!: string;
  @ApiProperty({ example: '4h', description: 'Duração do token' }) expires_in!: string;
}

export class OkDto { @ApiProperty({ example: true }) ok!: boolean; }
