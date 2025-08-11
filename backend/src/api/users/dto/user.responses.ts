import { ApiProperty } from '@nestjs/swagger';

export class UserListItemDto {
  @ApiProperty({ example: '679fd2d91f0c2b1aa9f4d6d1' }) _id!: string;
  @ApiProperty({ example: 'joao@empresa.com' }) email!: string;
  @ApiProperty({ example: 'admin', enum: ['admin','user'] }) role!: string;
  @ApiProperty({ example: '2025-08-11T14:35:40.286Z' }) createdAt!: string;
}
