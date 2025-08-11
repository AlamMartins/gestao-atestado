// src/api/users/users.controller.ts
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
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
  ApiQuery,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { AdminGuard } from '../auth/admin.guard';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

/* ==============================
   DTOs de resposta para Swagger
   ============================== */

class HealthDto {
  @ApiProperty({ example: true }) ok!: boolean;
}

export class MeDto {
  @ApiProperty({ example: '679fd2d91f0c2b1aa9f4d6d1' }) userId!: string;
  @ApiProperty({ example: 'admin@admin.com' }) email!: string;
  @ApiProperty({ example: 'admin', enum: ['admin', 'user'] }) role!: string;
}

export class UserItemDto {
  @ApiProperty({ example: '679fd2d91f0c2b1aa9f4d6d1' }) _id!: string;
  @ApiProperty({ example: 'joao@empresa.com' }) email!: string;
  @ApiProperty({ example: 'user', enum: ['admin', 'user'] }) role!: string;
  @ApiProperty({ example: '2025-08-11T14:35:40.286Z' }) createdAt!: string;
}

class PaginatedUsersDto {
  @ApiProperty({ type: [UserItemDto] }) items!: UserItemDto[];
  @ApiProperty({ example: 1 }) page!: number;
  @ApiProperty({ example: 20 }) limit!: number;
  @ApiProperty({ example: 42 }) total!: number;
}

/* ==============================
   Controller
   ============================== */

@ApiTags('users')
@ApiExtraModels(UserItemDto, PaginatedUsersDto, MeDto)
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @ApiOperation({ summary: 'Healthcheck público' })
  @ApiOkResponse({ type: HealthDto })
  @Get('health')
  health(): HealthDto {
    return { ok: true };
  }

  @ApiOperation({ summary: 'Dados do usuário autenticado (via JWT)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOkResponse({ type: MeDto })
  @Get('me')
  me(@Req() req: any): MeDto {
    return req.user; // { userId, email, role }
  }

  // -----  ADMIN-ONLY -----

  @ApiOperation({ summary: 'Listar usuários (admin)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiQuery({ name: 'q', required: false, description: 'Filtro por e-mail (parcial)' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  @ApiOkResponse({
    description: 'Lista paginada de usuários',
    schema: { $ref: getSchemaPath(PaginatedUsersDto) },
  })
  @Get()
  list(@Query() query: any) {
    return this.users.list(query);
  }

  @ApiOperation({ summary: 'Criar usuário (admin)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiCreatedResponse({ description: 'Usuário criado', type: UserItemDto })
  @ApiBadRequestResponse({ description: 'Validação falhou / E-mail já cadastrado' })
  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.users.create(dto);
  }

  @ApiOperation({ summary: 'Detalhar usuário (admin)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiParam({ name: 'id', example: '679fd2d91f0c2b1aa9f4d6d1' })
  @ApiOkResponse({ type: UserItemDto })
  @ApiNotFoundResponse({ description: 'Usuário não encontrado' })
  @Get(':id')
  get(@Param('id') id: string) {
    return this.users.findById(id);
  }

  @ApiOperation({ summary: 'Atualizar usuário (admin)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiParam({ name: 'id', example: '679fd2d91f0c2b1aa9f4d6d1' })
  @ApiOkResponse({ type: UserItemDto })
  @ApiBadRequestResponse({ description: 'Validação falhou' })
  @ApiNotFoundResponse({ description: 'Usuário não encontrado' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.users.update(id, dto);
  }

  @ApiOperation({ summary: 'Remover usuário (admin)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiParam({ name: 'id', example: '679fd2d91f0c2b1aa9f4d6d1' })
  @ApiOkResponse({ schema: { properties: { ok: { type: 'boolean', example: true } } } })
  @ApiNotFoundResponse({ description: 'Usuário não encontrado' })
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.users.remove(id);
  }
}
